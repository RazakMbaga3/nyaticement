import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { COLLECTIONS, slugify } from '@/app/lib/content/collections';
import { writeFile } from '@/app/lib/admin/store';
import { currentUser } from '@/app/lib/admin/request';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'doc', 'docx', 'xls', 'xlsx'];

export async function POST(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'The file could not be read. It may be larger than 4 MB.' }, { status: 400 });
  }
  const file = form.get('file');
  const collection = String(form.get('collection') || '');
  if (!Object.hasOwn(COLLECTIONS, collection)) {
    return NextResponse.json({ error: 'Unknown section.' }, { status: 400 });
  }
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file was sent.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Files must be 4 MB or smaller. Compress the file and try again.' }, { status: 413 });
  }
  const original = String(file.name || 'file');
  const dot = original.lastIndexOf('.');
  const ext = dot > 0 ? original.slice(dot + 1).toLowerCase() : '';
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json(
      { error: `Only these file types can be uploaded: ${ALLOWED.join(', ')}.` },
      { status: 400 }
    );
  }
  const base = slugify(dot > 0 ? original.slice(0, dot) : original).slice(0, 60) || 'file';
  const name = `${base}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
  const year = new Date().getFullYear();
  const repoPath = `public/uploads/${collection}/${year}/${name}`;

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(repoPath, buf, { sha: null, message: `Upload ${name}`, author: await currentUser() });
  } catch (e) {
    return NextResponse.json({ error: `Upload failed: ${e.message}` }, { status: 502 });
  }
  return NextResponse.json({ path: `/uploads/${collection}/${year}/${name}` });
}
