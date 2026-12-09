import { NextResponse } from 'next/server';
import { COLLECTIONS } from '@/app/lib/content/collections';
import { applyChange, loadCollection } from '@/app/lib/admin/content';
import { currentUser } from '@/app/lib/admin/request';

export const dynamic = 'force-dynamic';

const MAX_BODY = 512 * 1024;

function collectionOr404(key) {
  return Object.hasOwn(COLLECTIONS, key) ? key : null;
}

export async function GET(_request, { params }) {
  const key = collectionOr404((await params).collection);
  if (!key) return NextResponse.json({ error: 'Unknown section.' }, { status: 404 });
  try {
    const { items, sha } = await loadCollection(key);
    return NextResponse.json({ items, sha });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}

export async function POST(request, { params }) {
  const key = collectionOr404((await params).collection);
  if (!key) return NextResponse.json({ error: 'Unknown section.' }, { status: 404 });

  const text = await request.text();
  if (text.length > MAX_BODY) return NextResponse.json({ error: 'This is too long to save in one go.' }, { status: 413 });
  let change;
  try { change = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad request.' }, { status: 400 }); }

  try {
    const result = await applyChange(key, change, await currentUser());
    if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ items: result.items, item: result.item, sha: result.sha });
  } catch (e) {
    return NextResponse.json({ error: `Could not save: ${e.message}` }, { status: 502 });
  }
}
