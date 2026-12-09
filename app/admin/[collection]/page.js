'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { COLLECTIONS, getPath, isPublished, optionLabel } from '@/app/lib/content/collections';
import AdminShell from '../_components/AdminShell';
import { api, formatDate, previewUrl, today } from '../_components/api';
import { Alert, Badge, ConfirmDialog, Spinner, btn, inputClass, useToast } from '../_components/ui';

function cellValue(col, name, item) {
  const field = col.fields.find((f) => f.name === name);
  const value = getPath(item, name);
  if (value == null || value === '') return '—';
  if (field?.type === 'select') return optionLabel(field.options, value);
  if (field?.type === 'date') return formatDate(value);
  return String(value);
}

function thumbOf(col, item) {
  const f = col.fields.find((x) => x.type === 'image');
  return f ? getPath(item, f.name) : null;
}

export default function CollectionList() {
  const { collection: key } = useParams();
  const col = COLLECTIONS[key];
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/content/${key}`)
      .then((d) => setItems(d.items || []))
      .catch((e) => setError(e.message));
  }, [key]);

  useEffect(() => {
    if (col) load();
  }, [col, load]);

  const rows = useMemo(() => {
    if (!items || !col) return [];
    let list = [...items];
    if (!col.ordered && col.sortBy) {
      list.sort((a, b) => String(getPath(b, col.sortBy) || '').localeCompare(String(getPath(a, col.sortBy) || '')));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((it) =>
        [getPath(it, 'title'), getPath(it, 'title_sw'), String(it.id)].some((v) => v && String(v).toLowerCase().includes(q))
      );
    }
    return list;
  }, [items, col, query]);

  if (!col) notFound();

  async function move(index, delta) {
    const ids = items.map((x) => x.id);
    const j = index + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    const before = items;
    setItems(ids.map((id) => items.find((x) => x.id === id)));
    try {
      const d = await api(`/api/admin/content/${key}`, { json: { op: 'reorder', ids } });
      setItems(d.items);
      toast('Order saved. Live on the website in about 2–4 minutes.');
    } catch (e) {
      setItems(before);
      toast(e.message, 'error');
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      const d = await api(`/api/admin/content/${key}`, { json: { op: 'delete', id: toDelete.id } });
      setItems(d.items);
      toast(`Deleted "${getPath(toDelete, 'title') || toDelete.id}".`);
      setToDelete(null);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const reorderable = col.ordered && !query.trim();
  const now = today();

  return (
    <AdminShell
      title={col.label}
      actions={<Link href={`/admin/${key}/new`} className={btn.primary}>+ Add {col.singular}</Link>}
    >
      <div className="max-w-6xl">
        <p className="mb-4 text-sm text-gray-600">{col.description}</p>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label htmlFor="search" className="sr-only">Search</label>
          <input
            id="search"
            type="search"
            placeholder="Search by title…"
            className={`${inputClass} max-w-xs`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {items && <span className="text-sm text-gray-500">{rows.length} of {items.length}</span>}
          {col.ordered && (
            <span className="text-xs text-gray-500">Use the arrows to change the order shown on the website.</span>
          )}
        </div>

        {error && (
          <Alert tone="error" title="Could not load" action={<button className={btn.small} onClick={load}>Try again</button>}>
            {error}
          </Alert>
        )}

        {!items && !error && (
          <p className="flex items-center gap-2 py-10 text-sm text-gray-500"><Spinner /> Loading…</p>
        )}

        {items && items.length === 0 && (
          <div className="border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
            <p className="text-gray-700">Nothing here yet.</p>
            <Link href={`/admin/${key}/new`} className={`${btn.primary} mt-4`}>+ Add the first {col.singular}</Link>
          </div>
        )}

        {items && items.length > 0 && (
          <div className="overflow-x-auto border border-gray-200 bg-white">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  {col.ordered && <th className="w-20 px-3 py-3"><span className="sr-only">Order</span></th>}
                  <th className="px-4 py-3">Title</th>
                  {col.columns.map((c) => (
                    <th key={c} className="hidden px-4 py-3 md:table-cell">
                      {col.fields.find((f) => f.name === c)?.label || c}
                    </th>
                  ))}
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((item) => {
                  const index = items.indexOf(item);
                  const thumb = thumbOf(col, item);
                  const closed = key === 'jobs' && item.closingDate && item.closingDate < now;
                  const tenderClosed = key === 'tenders' && item.closingDate && item.closingDate < now;
                  return (
                    <tr key={String(item.id)} className="align-top hover:bg-gray-50">
                      {col.ordered && (
                        <td className="whitespace-nowrap px-3 py-3">
                          <button
                            type="button"
                            className={btn.small}
                            onClick={() => move(index, -1)}
                            disabled={!reorderable || index === 0}
                            aria-label="Move up"
                          >↑</button>{' '}
                          <button
                            type="button"
                            className={btn.small}
                            onClick={() => move(index, 1)}
                            disabled={!reorderable || index === items.length - 1}
                            aria-label="Move down"
                          >↓</button>
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-3">
                          {thumb && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={previewUrl(thumb)} alt="" className="hidden h-12 w-16 flex-shrink-0 border border-gray-200 object-cover sm:block" />
                          )}
                          <div className="min-w-0">
                            <Link href={`/admin/${key}/${encodeURIComponent(item.id)}`} className="font-semibold text-nyati-navy hover:underline">
                              {getPath(item, 'title') || <em className="text-gray-400">Untitled</em>}
                            </Link>
                            {getPath(item, 'title_sw') && <p className="mt-0.5 text-xs text-gray-500">{getPath(item, 'title_sw')}</p>}
                            <p className="mt-1 text-xs text-gray-500 md:hidden">
                              {col.columns.map((c) => cellValue(col, c, item)).join(' · ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      {col.columns.map((c) => (
                        <td key={c} className="hidden whitespace-nowrap px-4 py-3 text-gray-700 md:table-cell">{cellValue(col, c, item)}</td>
                      ))}
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {isPublished(item) ? <Badge color="green">Published</Badge> : <Badge color="gray">Draft</Badge>}
                          {closed && <Badge color="red">Closed</Badge>}
                          {tenderClosed && <Badge color="red">Closed</Badge>}
                          {item.featured && <Badge color="orange">Featured</Badge>}
                          {item.builtIn && <Badge color="navy">Built-in page</Badge>}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="flex justify-end gap-3">
                          <Link href={`/admin/${key}/${encodeURIComponent(item.id)}`} className={btn.link}>Edit</Link>
                          <a href={col.publicPath(item)} target="_blank" rel="noopener noreferrer" className={btn.link}>View</a>
                          <Link href={`/admin/${key}/new?copy=${encodeURIComponent(item.id)}`} className={btn.link}>Duplicate</Link>
                          <button type="button" className="text-sm font-medium text-red-700 hover:underline" onClick={() => setToDelete(item)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete this ${col.singular}?`}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => !busy && setToDelete(null)}
      >
        <p>
          <strong>{toDelete && (getPath(toDelete, 'title') || toDelete.id)}</strong> will be removed from the website.
          {toDelete?.builtIn && ' Its hand-built page stays in the code but will no longer be listed.'}
        </p>
        <p className="mt-2">To hide it for now instead, open it and untick <em>Published</em>.</p>
      </ConfirmDialog>
    </AdminShell>
  );
}
