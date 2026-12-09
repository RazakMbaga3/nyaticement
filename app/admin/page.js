'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { COLLECTIONS, COLLECTION_KEYS, isPublished } from '@/app/lib/content/collections';
import AdminShell from './_components/AdminShell';
import { api, formatDateTime, today } from './_components/api';
import { Alert, Spinner, btn } from './_components/ui';

function summarise(key, items) {
  const live = items.filter(isPublished);
  const drafts = items.length - live.length;
  const parts = [`${live.length} published`];
  if (drafts) parts.push(`${drafts} draft${drafts === 1 ? '' : 's'}`);
  if (key === 'jobs') {
    const open = live.filter((j) => !j.closingDate || j.closingDate >= today()).length;
    parts.push(`${open} open`);
  }
  return parts.join(' · ');
}

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [changes, setChanges] = useState(null);
  const [changesError, setChangesError] = useState('');

  useEffect(() => {
    COLLECTION_KEYS.forEach((key) => {
      api(`/api/admin/content/${key}`)
        .then((d) => setCounts((c) => ({ ...c, [key]: summarise(key, d.items || []) })))
        .catch((e) => setCounts((c) => ({ ...c, [key]: `Could not load: ${e.message}` })));
    });
    api('/api/admin/session?changes')
      .then((d) => setChanges(d.changes || []))
      .catch((e) => { setChanges([]); setChangesError(e.message); });
  }, []);

  return (
    <AdminShell title="Dashboard">
      <div className="max-w-6xl space-y-8">
        <Alert tone="info" title="How publishing works">
          Changes are saved to GitHub and the site rebuilds automatically — they appear in about 2–4 minutes.
          Untick <em>Published</em> on anything you want to keep as a draft.
        </Alert>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">Content</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {COLLECTION_KEYS.map((key) => {
              const col = COLLECTIONS[key];
              return (
                <div key={key} className="flex flex-col border border-gray-200 bg-white p-5">
                  <h3 className="text-lg font-bold text-nyati-navy">
                    <Link href={`/admin/${key}`} className="hover:underline">{col.label}</Link>
                  </h3>
                  <p className="mt-1 flex-1 text-sm text-gray-600">{col.description}</p>
                  <p className="mt-3 text-sm font-medium text-gray-800">
                    {counts[key] ?? <span className="inline-flex items-center gap-2 text-gray-500"><Spinner /> Loading…</span>}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Link href={`/admin/${key}`} className={btn.secondary}>Manage</Link>
                    <Link href={`/admin/${key}/new`} className={btn.primary}>+ Add {col.singular}</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">Recent changes</h2>
          <div className="border border-gray-200 bg-white">
            {changes === null && (
              <p className="flex items-center gap-2 p-5 text-sm text-gray-500"><Spinner /> Loading…</p>
            )}
            {changesError && <p className="p-5 text-sm text-red-700">{changesError}</p>}
            {changes && changes.length === 0 && !changesError && (
              <p className="p-5 text-sm text-gray-500">
                No changes to show yet. The history appears here once the admin saves to GitHub.
              </p>
            )}
            {changes && changes.length > 0 && (
              <ul className="divide-y divide-gray-100">
                {changes.map((c) => (
                  <li key={c.sha} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm">
                    <span className="min-w-0 font-medium text-gray-900">{c.message}</span>
                    <span className="text-gray-500">
                      {c.by && <>{c.by} · </>}
                      {formatDateTime(c.date)}
                      {c.url && (
                        <>
                          {' · '}
                          <a href={c.url} target="_blank" rel="noopener noreferrer" className={btn.link}>{c.sha}</a>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
