// Where the admin reads and saves content.
//
// On Vercel, content lives in the GitHub repository: every save is a commit,
// and the commit triggers a new deployment, so the site updates a couple of
// minutes later and every change has history and can be rolled back.
// In local development without a token, files are read and written on disk.
//
// Environment:
//   GITHUB_TOKEN   fine-grained token with "Contents: read and write" on the repo
//   GITHUB_REPO    owner/name, e.g. RazakMbaga3/nyaticement
//   GITHUB_BRANCH  branch to commit to; defaults to the branch Vercel deployed
//                  this build from, so a preview edits its own branch only
import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const API = 'https://api.github.com';

export class ConflictError extends Error {}

export function backend() {
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
    return {
      kind: 'github',
      repo: process.env.GITHUB_REPO,
      branch: process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'master',
    };
  }
  if (process.env.NODE_ENV !== 'production') return { kind: 'local', branch: 'working copy' };
  return { kind: 'none' };
}

export function backendProblem() {
  return backend().kind === 'none'
    ? 'Saving is not set up: add GITHUB_TOKEN and GITHUB_REPO to the Vercel project.'
    : null;
}

async function gh(url, init = {}) {
  const res = await fetch(`${API}${url}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'website-content-admin',
      ...(init.headers || {}),
    },
  });
  if (res.status === 409 || res.status === 422) {
    const body = await res.text();
    if (res.status === 409 || /sha/i.test(body)) throw new ConflictError('The file changed while you were editing.');
    throw new Error(`GitHub refused the change: ${body.slice(0, 200)}`);
  }
  if (!res.ok && res.status !== 404) {
    throw new Error(`GitHub error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res;
}

const repoPath = (p) => p.split('/').map(encodeURIComponent).join('/');
const localPath = (p) => {
  const root = process.cwd();
  const full = path.resolve(root, p);
  if (!full.startsWith(root + path.sep)) throw new Error('Path outside the project.');
  return full;
};

/** Reads a file: { content: Buffer, sha } or null if it does not exist. */
export async function readFile(p) {
  const b = backend();
  if (b.kind === 'github') {
    const res = await gh(`/repos/${b.repo}/contents/${repoPath(p)}?ref=${encodeURIComponent(b.branch)}`);
    if (res.status === 404) return null;
    const meta = await res.json();
    if (meta.content && meta.encoding === 'base64') {
      return { content: Buffer.from(meta.content, 'base64'), sha: meta.sha };
    }
    // Files over 1 MB come without content; fetch the blob instead.
    const blob = await (await gh(`/repos/${b.repo}/git/blobs/${meta.sha}`)).json();
    return { content: Buffer.from(blob.content, 'base64'), sha: meta.sha };
  }
  if (b.kind === 'local') {
    try {
      const content = await fs.readFile(localPath(p));
      return { content, sha: crypto.createHash('sha1').update(content).digest('hex') };
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }
  throw new Error(backendProblem());
}

/**
 * Writes a file. Pass the sha it was read at to refuse overwriting someone
 * else's change (ConflictError); pass null to create a new file.
 */
export async function writeFile(p, content, { sha, message, author }) {
  const b = backend();
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content);
  if (b.kind === 'github') {
    const body = {
      message: author ? `${message}\n\nEdited in the website admin by ${author}.` : message,
      content: buf.toString('base64'),
      branch: b.branch,
    };
    if (sha) body.sha = sha;
    const res = await gh(`/repos/${b.repo}/contents/${repoPath(p)}`, { method: 'PUT', body: JSON.stringify(body) });
    const data = await res.json();
    return { sha: data.content?.sha, commit: data.commit?.sha };
  }
  if (b.kind === 'local') {
    const full = localPath(p);
    if (sha !== undefined) {
      const current = await readFile(p);
      if ((current?.sha || null) !== (sha || null)) throw new ConflictError('The file changed while you were editing.');
    }
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, buf);
    return { sha: crypto.createHash('sha1').update(buf).digest('hex') };
  }
  throw new Error(backendProblem());
}

/** Recent content changes, newest first (GitHub only). */
export async function recentChanges(limit = 10) {
  const b = backend();
  if (b.kind !== 'github') return [];
  const res = await gh(`/repos/${b.repo}/commits?sha=${encodeURIComponent(b.branch)}&path=content&per_page=${limit}`);
  if (!res.ok) return [];
  const commits = await res.json();
  return commits.map((c) => ({
    sha: c.sha.slice(0, 7),
    message: c.commit.message.split('\n')[0],
    by: (c.commit.message.match(/Edited in the website admin by (.+)\./) || [])[1] || c.commit.author?.name,
    date: c.commit.author?.date,
    url: c.html_url,
  }));
}
