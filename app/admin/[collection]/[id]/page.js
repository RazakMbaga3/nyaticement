'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  COLLECTIONS,
  blankItem,
  getPath,
  isEmpty,
  setPath,
  slugify,
  validateItem,
} from '@/app/lib/content/collections';
import AdminShell from '../../_components/AdminShell';
import { api, formatDateTime } from '../../_components/api';
import { Field } from '../../_components/fields';
import { Alert, Badge, Spinner, btn, inputClass, useToast } from '../../_components/ui';

const META_KEYS = ['updatedAt', 'updatedBy'];

/** Groups fields under their `section` heading (a field without one joins the previous section). */
function groupFields(fields) {
  const groups = [];
  for (const f of fields) {
    if (f.section || groups.length === 0) groups.push({ title: f.section || null, fields: [] });
    groups[groups.length - 1].fields.push(f);
  }
  return groups;
}

/** Drops empty optional values so the saved JSON stays tidy. */
function cleanItem(col, item) {
  const required = new Set(col.fields.filter((f) => f.required).map((f) => f.name));
  const walk = (value, path) => {
    if (Array.isArray(value)) {
      const arr = value
        .map((v, i) => walk(v, `${path}.${i}`))
        .filter((v) => !(v === undefined || (typeof v === 'string' && v.trim() === '')))
        .filter((v) => !(v && typeof v === 'object' && !Array.isArray(v) && 'file' in v && !v.file));
      return arr.length || required.has(path) ? arr : undefined;
    }
    if (value && typeof value === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(value)) {
        const child = walk(v, path ? `${path}.${k}` : k);
        if (child !== undefined) out[k] = child;
      }
      return Object.keys(out).length || !path ? out : undefined;
    }
    if (typeof value === 'string') {
      const t = value.replace(/\s+$/, '');
      return t === '' && !required.has(path) ? undefined : t;
    }
    return value;
  };
  return walk(item, '');
}

function Editor() {
  const { collection: key, id: rawId } = useParams();
  const id = decodeURIComponent(rawId);
  const search = useSearchParams();
  const copyFrom = search.get('copy');
  const router = useRouter();
  const toast = useToast();
  const col = COLLECTIONS[key];
  const isNew = id === 'new';

  const [allItems, setAllItems] = useState(null);
  const [original, setOriginal] = useState(null); // saved copy (null when new)
  const [item, setItem] = useState(null);
  const [baseline, setBaseline] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState([]);
  const [conflict, setConflict] = useState('');
  const [saving, setSaving] = useState(false);
  const topRef = useRef(null);
  const justSaved = useRef(null);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const { items } = await api(`/api/admin/content/${key}`);
      setAllItems(items);
      let start;
      let orig = null;
      if (isNew) {
        const src = copyFrom && items.find((x) => String(x.id) === copyFrom);
        if (src) {
          start = JSON.parse(JSON.stringify(src));
          META_KEYS.forEach((k) => delete start[k]);
          delete start.builtIn;
          start.title = `${start.title || ''} (copy)`;
          start.published = false;
          start.id = col.idType === 'number' ? undefined : slugify(start.title);
        } else {
          start = blankItem(key);
        }
      } else {
        orig = items.find((x) => String(x.id) === id);
        if (!orig) {
          setLoadError(`This ${col.singular} no longer exists. It may have been deleted.`);
          return;
        }
        start = JSON.parse(JSON.stringify(orig));
      }
      setOriginal(orig);
      setItem(start);
      setBaseline(JSON.stringify(start));
      setIdTouched(!isNew || !!copyFrom);
      setErrors([]);
      setConflict('');
    } catch (e) {
      setLoadError(e.message);
    }
  }, [key, id, isNew, copyFrom, col]);

  useEffect(() => {
    if (!col) return;
    if (justSaved.current !== null && justSaved.current === id) {
      justSaved.current = null;
      return;
    }
    load();
  }, [col, id, load]);

  const dirty = item !== null && JSON.stringify(item) !== baseline;

  // Warn before leaving with unsaved changes (tab close and in-app links).
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e) => { e.preventDefault(); e.returnValue = ''; };
    const onClick = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      if (!window.confirm('You have unsaved changes. Leave without saving?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  const setValue = useCallback(
    (path, value) => {
      setItem((prev) => {
        const v = typeof value === 'function' ? value(getPath(prev, path)) : value;
        let next = setPath(prev, path, v);
        if (path === 'title' && col.idType === 'slug' && !idTouched && !prev.builtIn) {
          next = { ...next, id: slugify(v) };
        }
        return next;
      });
    },
    [col, idTouched]
  );

  const groups = useMemo(() => (col ? groupFields(col.fields) : []), [col]);

  if (!col) notFound();

  async function save() {
    setConflict('');
    const cleaned = cleanItem(col, item);
    const toCheck = isNew && col.idType === 'number' ? { ...cleaned, id: 1 } : cleaned;
    const problems = validateItem(key, toCheck);
    if (problems.length) {
      setErrors(problems);
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setErrors([]);
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/${key}`, {
        json: {
          op: 'save',
          item: cleaned,
          isNew,
          originalId: original ? original.id : undefined,
          baseUpdatedAt: original ? original.updatedAt || null : null,
        },
      });
      const saved = res.item;
      setAllItems(res.items);
      setOriginal(saved);
      setItem(saved);
      setBaseline(JSON.stringify(saved));
      setIdTouched(true);
      toast('Saved. Live on the website in about 2–4 minutes.');
      if (isNew || String(saved.id) !== id) {
        justSaved.current = String(saved.id);
        router.replace(`/admin/${key}/${encodeURIComponent(saved.id)}`);
      }
    } catch (e) {
      if (e.status === 409) setConflict(e.message);
      else setErrors([e.message]);
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally {
      setSaving(false);
    }
  }

  const title = isNew ? `New ${col.singular}` : getPath(item, 'title') || `Edit ${col.singular}`;
  const builtIn = !!item?.builtIn;
  const idChanged = original && item && String(item.id) !== String(original.id);
  const liveUrl = original && col.publicPath(original);

  const actions = item && (
    <>
      {dirty && <span className="hidden text-xs text-gray-500 sm:inline">Unsaved changes</span>}
      {liveUrl && (
        <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={`${btn.secondary} hidden sm:inline-flex`}>View on site ↗</a>
      )}
      <button type="button" className={btn.primary} onClick={save} disabled={saving || (!dirty && !isNew)}>
        {saving && <Spinner />} {saving ? 'Saving…' : 'Save'}
      </button>
    </>
  );

  return (
    <AdminShell title={title} actions={actions}>
      <div ref={topRef} className="max-w-5xl scroll-mt-28">
        <p className="mb-4 text-sm">
          <Link href={`/admin/${key}`} className={btn.link}>← All {col.label.toLowerCase()}</Link>
        </p>

        {loadError && (
          <Alert tone="error" title="Could not open" action={<button className={btn.small} onClick={load}>Try again</button>}>
            {loadError}
          </Alert>
        )}

        {!item && !loadError && (
          <p className="flex items-center gap-2 py-10 text-sm text-gray-500"><Spinner /> Loading…</p>
        )}

        {item && (
          <div className="space-y-6">
            {conflict && (
              <Alert
                tone="error"
                title="Not saved: someone else changed this"
                action={
                  <button
                    type="button"
                    className={btn.small}
                    onClick={() => {
                      if (window.confirm('Reload the latest version? Your unsaved edits on this page will be lost. Copy any text you need first.')) {
                        setBaseline(JSON.stringify(item));
                        load();
                      }
                    }}
                  >
                    Reload latest
                  </button>
                }
              >
                {conflict} Your edits are still on this page.
              </Alert>
            )}
            {errors.length > 0 && (
              <Alert tone="error" title="Please fix the following before saving">
                <ul className="list-disc pl-5">
                  {errors.map((e) => <li key={e}>{e}</li>)}
                </ul>
              </Alert>
            )}
            {builtIn && (
              <Alert tone="info" title="This post is a hand-built page">
                Its article text is written in the website code, so only the details shown on the blog list
                (title, summary, date, category, cover photo) can be changed here.
              </Alert>
            )}

            {/* Web address / ID */}
            <section className="border border-gray-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">Web address</h2>
              {col.idType === 'number' ? (
                <p className="text-sm text-gray-700">
                  {isNew ? (
                    <>A number is assigned when you save, e.g. <code className="bg-gray-100 px-1">{col.publicPath({ id: 'N' })}</code></>
                  ) : (
                    <>Article number <strong>{item.id}</strong> — <code className="bg-gray-100 px-1">{col.publicPath(item)}</code></>
                  )}
                </p>
              ) : (
                <div>
                  <label htmlFor="item-id" className="mb-1 block text-sm font-semibold text-gray-900">
                    ID<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="item-id"
                    className={`${inputClass} max-w-xl font-mono`}
                    value={item.id ?? ''}
                    readOnly={builtIn}
                    onChange={(e) => {
                      setIdTouched(true);
                      setItem((prev) => ({ ...prev, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }));
                    }}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    {builtIn
                      ? 'Fixed: it matches the hand-built page.'
                      : isNew && !idTouched
                        ? 'Made from the English title. Lowercase letters, numbers and dashes only.'
                        : 'Lowercase letters, numbers and dashes only.'}{' '}
                    Link: <code className="bg-gray-100 px-1">{col.publicPath({ ...item, slug: item.id, id: item.id || '…' })}</code>
                  </p>
                  {idChanged && (
                    <p className="mt-2 text-sm font-medium text-orange-800">
                      Changing the ID changes the web address. Links people have already shared to the old address will stop working.
                    </p>
                  )}
                </div>
              )}
            </section>

            {groups.map((g, gi) => {
              const fields = g.fields.filter((f) => !(builtIn && f.builtInHidden));
              if (!fields.length) return null;
              return (
                <section key={gi} className="border border-gray-200 bg-white p-5">
                  {g.title && <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">{g.title}</h2>}
                  <div className="space-y-6">
                    {fields.map((f) => (
                      <Field
                        key={f.name}
                        field={f}
                        item={item}
                        setValue={setValue}
                        collection={key}
                        allItems={allItems || []}
                        currentId={item.id}
                      />
                    ))}
                  </div>
                </section>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
              <div className="text-xs text-gray-500">
                {original?.updatedAt && (
                  <>Last saved {formatDateTime(original.updatedAt)}{original.updatedBy && <> by {original.updatedBy}</>}. </>
                )}
                {item.published === false ? <Badge color="gray">Draft — hidden from the website</Badge> : <Badge color="green">Will be published</Badge>}
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/${key}`} className={btn.secondary}>Cancel</Link>
                <button type="button" className={btn.primary} onClick={save} disabled={saving || (!dirty && !isNew)}>
                  {saving && <Spinner />} {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function EditPage() {
  return (
    <Suspense fallback={null}>
      <Editor />
    </Suspense>
  );
}
