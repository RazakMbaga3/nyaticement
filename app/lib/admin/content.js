import 'server-only';
import { COLLECTIONS, validateItem, getPath } from '@/app/lib/content/collections';
import { readFile, writeFile, ConflictError } from './store';

export async function loadCollection(key) {
  const col = COLLECTIONS[key];
  const file = await readFile(col.file);
  if (!file) return { items: [], sha: null };
  return { items: JSON.parse(file.content.toString('utf8')), sha: file.sha };
}

const sameId = (a, b) => String(a) === String(b);
const titleOf = (item) => getPath(item, 'title') || item?.id;

/**
 * Applies one change to the latest saved copy of a collection and saves it.
 * Working on the latest copy (rather than the editor's whole list) means two
 * people editing different items never overwrite each other. Editing the
 * same item is caught with its updatedAt stamp. Retries once if the file
 * changed between reading and writing.
 *
 *   { op: 'save', item, originalId?, baseUpdatedAt? }
 *   { op: 'delete', id }
 *   { op: 'reorder', ids }
 */
export async function applyChange(key, change, user) {
  const col = COLLECTIONS[key];
  for (let attempt = 0; attempt < 2; attempt++) {
    const { items, sha } = await loadCollection(key);
    let next = items;
    let message;
    let saved;

    if (change.op === 'save') {
      const item = { ...change.item };
      if (change.isNew && col.idType === 'number') {
        item.id = items.reduce((max, x) => Math.max(max, Number(x.id) || 0), 0) + 1;
      }
      const errors = validateItem(key, item);
      if (errors.length) return { status: 400, error: errors.join(' ') };

      const lookupId = change.originalId ?? item.id;
      const index = change.isNew ? -1 : items.findIndex((x) => sameId(x.id, lookupId));
      if (!change.isNew && index === -1) {
        return { status: 409, error: 'This item was deleted by someone else. Copy your text before leaving the page.' };
      }
      if (index !== -1 && (items[index].updatedAt || null) !== (change.baseUpdatedAt || null)) {
        return {
          status: 409,
          error: `${items[index].updatedBy || 'Someone'} changed this ${col.singular} while you were editing it. Reload to see their version.`,
        };
      }
      const clash = items.findIndex((x) => sameId(x.id, item.id));
      if (clash !== -1 && clash !== index) {
        return { status: 400, error: `Another ${col.singular} already uses the ID "${item.id}". Choose a different one.` };
      }

      // Keep fields the form does not show (e.g. builtIn) from the saved copy.
      saved = { ...(index === -1 ? {} : items[index]), ...item, updatedAt: new Date().toISOString(), updatedBy: user };
      if (index === -1) next = col.ordered ? [...items, saved] : [saved, ...items];
      else next = items.map((x, i) => (i === index ? saved : x));
      message = `${col.label}: ${index === -1 ? 'add' : 'update'} "${titleOf(saved)}"`;
    } else if (change.op === 'delete') {
      const target = items.find((x) => sameId(x.id, change.id));
      if (!target) return { status: 200, items, sha };
      next = items.filter((x) => !sameId(x.id, change.id));
      message = `${col.label}: delete "${titleOf(target)}"`;
    } else if (change.op === 'reorder' && col.ordered) {
      const ids = (change.ids || []).map(String);
      const byId = new Map(items.map((x) => [String(x.id), x]));
      next = [...ids.filter((id) => byId.has(id)).map((id) => byId.get(id)), ...items.filter((x) => !ids.includes(String(x.id)))];
      message = `${col.label}: reorder`;
    } else {
      return { status: 400, error: 'Unknown change.' };
    }

    try {
      const res = await writeFile(col.file, JSON.stringify(next, null, 2) + '\n', { sha, message, author: user });
      return { status: 200, items: next, sha: res.sha, item: saved };
    } catch (e) {
      if (e instanceof ConflictError && attempt === 0) continue;
      throw e;
    }
  }
  return { status: 409, error: 'The content changed several times while saving. Please try again.' };
}
