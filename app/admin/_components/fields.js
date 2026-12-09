'use client';

import { useRef, useState } from 'react';
import { COLLECTIONS, getPath, swPath } from '@/app/lib/content/collections';
import { renderMarkdown } from '@/app/lib/markdown';
import { previewUrl } from './api';
import { prepareImage, uploadFile } from './upload';
import { Spinner, btn, inputClass } from './ui';

const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
const FILE_ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp';

const fieldId = (path) => `f-${path.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

// ---- Upload button -----------------------------------------------------------

function UploadButton({ collection, accept, image, multiple, label, onUploaded }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  async function handle(e) {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setError('');
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress(0);
        const ready = image ? await prepareImage(files[i]) : files[i];
        const path = await uploadFile(ready, collection, setProgress);
        onUploaded(path);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProgress(null);
    }
  }

  return (
    <div>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={handle} />
      <button type="button" className={btn.secondary} onClick={() => inputRef.current?.click()} disabled={progress !== null}>
        {progress !== null ? (
          <>
            <Spinner /> Uploading… {progress}%
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0-12l-4 4m4-4l4 4" />
            </svg>
            {label}
          </>
        )}
      </button>
      {error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}

// ---- Single inputs -----------------------------------------------------------

function ImageInput({ id, value, onChange, collection }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex h-24 w-36 flex-shrink-0 items-center justify-center overflow-hidden border border-gray-200 bg-gray-50">
        {value && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl(value)} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} />
        ) : (
          <span className="px-2 text-center text-xs text-gray-400">{value ? 'Preview not available' : 'No photo'}</span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <UploadButton
            collection={collection}
            accept={IMAGE_ACCEPT}
            image
            label={value ? 'Replace photo' : 'Upload photo'}
            onUploaded={(p) => { setBroken(false); onChange(p); }}
          />
          {value && (
            <button type="button" className={btn.secondary} onClick={() => onChange('')}>Remove</button>
          )}
        </div>
        <input
          id={id}
          className={`${inputClass} font-mono text-xs`}
          placeholder="or paste a path, e.g. /images/news/photo.jpg"
          value={value || ''}
          onChange={(e) => { setBroken(false); onChange(e.target.value); }}
        />
      </div>
    </div>
  );
}

function FileInput({ id, value, onChange, collection }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <UploadButton collection={collection} accept={FILE_ACCEPT} label={value ? 'Replace file' : 'Upload file'} onUploaded={onChange} />
        {value && (
          <>
            <a href={previewUrl(value)} target="_blank" rel="noopener noreferrer" className={btn.link}>Open current file ↗</a>
            <button type="button" className="text-sm text-red-700 hover:underline" onClick={() => onChange('')}>Remove</button>
          </>
        )}
      </div>
      <input
        id={id}
        className={`${inputClass} font-mono text-xs`}
        placeholder="or paste a path, e.g. /docs/certificate.pdf"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function moveItem(list, i, delta) {
  const j = i + delta;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function RowControls({ index, length, onMove, onRemove }) {
  return (
    <div className="flex gap-1">
      <button type="button" className={btn.small} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up">↑</button>
      <button type="button" className={btn.small} onClick={() => onMove(1)} disabled={index === length - 1} aria-label="Move down">↓</button>
      <button type="button" className={`${btn.small} text-red-700`} onClick={onRemove} aria-label="Remove">✕</button>
    </div>
  );
}

function ImagesInput({ value, onChange, collection }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-3">
      {list.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((src, i) => (
            <li key={`${src}-${i}`} className="border border-gray-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl(src)} alt="" className="h-28 w-full object-cover" />
              <div className="flex items-center justify-between gap-1 p-1.5">
                <span className="truncate text-[11px] text-gray-500" title={src}>{src.split('/').pop()}</span>
                <RowControls
                  index={i}
                  length={list.length}
                  onMove={(d) => onChange(moveItem(list, i, d))}
                  onRemove={() => onChange(list.filter((_, k) => k !== i))}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <UploadButton
        collection={collection}
        accept={IMAGE_ACCEPT}
        image
        multiple
        label="Add photos"
        onUploaded={(p) => onChange((prev) => [...(Array.isArray(prev) ? prev : []), p])}
      />
    </div>
  );
}

function FilesInput({ value, onChange, collection }) {
  const list = Array.isArray(value) ? value : [];
  const update = (i, patch) => onChange(list.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {list.map((entry, i) => (
        <div key={i} className="space-y-2 border border-gray-200 bg-gray-50 p-3">
          <div className="flex items-center gap-2">
            <input
              className={inputClass}
              placeholder="Name shown on the website, e.g. Tender document"
              value={entry.label || ''}
              onChange={(e) => update(i, { label: e.target.value })}
              aria-label={`Document ${i + 1} name`}
            />
            <RowControls
              index={i}
              length={list.length}
              onMove={(d) => onChange(moveItem(list, i, d))}
              onRemove={() => onChange(list.filter((_, k) => k !== i))}
            />
          </div>
          <FileInput id={`file-${i}`} value={entry.file} onChange={(p) => update(i, { file: p })} collection={collection} />
        </div>
      ))}
      <button type="button" className={btn.secondary} onClick={() => onChange([...list, { label: '', file: '' }])}>
        + Add document
      </button>
    </div>
  );
}

function LinesInput({ id, value, onChange, lang }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-2">
      {list.map((text, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-2 w-5 flex-shrink-0 text-right text-xs text-gray-400">{i + 1}</span>
          <textarea
            id={i === 0 ? id : undefined}
            className={inputClass}
            rows={4}
            value={text}
            lang={lang}
            onChange={(e) => onChange(list.map((x, k) => (k === i ? e.target.value : x)))}
            aria-label={`Paragraph ${i + 1}`}
          />
          <RowControls
            index={i}
            length={list.length}
            onMove={(d) => onChange(moveItem(list, i, d))}
            onRemove={() => onChange(list.filter((_, k) => k !== i))}
          />
        </div>
      ))}
      <button type="button" className={btn.small} onClick={() => onChange([...list, ''])}>+ Add paragraph</button>
    </div>
  );
}

function MarkdownInput({ id, value, onChange, lang }) {
  const [tab, setTab] = useState('write');
  const tabClass = (t) =>
    `px-3 py-1.5 text-xs font-semibold ${tab === t ? 'bg-white text-nyati-navy border-b-2 border-nyati-orange' : 'text-gray-500 hover:text-gray-800'}`;
  return (
    <div className="border border-gray-300">
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button type="button" className={tabClass('write')} onClick={() => setTab('write')}>Write</button>
        <button type="button" className={tabClass('preview')} onClick={() => setTab('preview')}>Preview</button>
      </div>
      {tab === 'write' ? (
        <textarea
          id={id}
          lang={lang}
          className="block min-h-[220px] w-full resize-y border-0 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-inset focus:ring-nyati-navy"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div
          className="prose prose-sm max-w-none min-h-[220px] px-4 py-3"
          // renderMarkdown escapes all HTML; only its own tags are produced.
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value || '') || '<p class="text-gray-400">Nothing to preview yet.</p>' }}
        />
      )}
      <p className="border-t border-gray-200 bg-gray-50 px-3 py-1.5 text-[11px] text-gray-500">
        <code>## Heading</code> · <code>**bold**</code> · <code>*italic*</code> · <code>- bullet</code> · <code>1. numbered</code> ·{' '}
        <code>[link](https://…)</code> · blank line = new paragraph
      </p>
    </div>
  );
}

function RefsInput({ id, value, onChange, collection, allItems, currentId }) {
  const col = COLLECTIONS[collection];
  const list = Array.isArray(value) ? value : [];
  const max = 3;
  const titleOf = (rid) => {
    const it = allItems.find((x) => String(x.id) === String(rid));
    return it ? getPath(it, 'title') || it.id : `Missing (${rid})`;
  };
  const options = allItems.filter(
    (x) => String(x.id) !== String(currentId) && !list.some((r) => String(r) === String(x.id))
  );
  return (
    <div className="space-y-2">
      {list.length > 0 && (
        <ul className="space-y-1">
          {list.map((rid, i) => (
            <li key={String(rid)} className="flex items-center justify-between gap-2 border border-gray-200 bg-white px-3 py-1.5 text-sm">
              <span className="min-w-0 truncate">{titleOf(rid)}</span>
              <RowControls
                index={i}
                length={list.length}
                onMove={(d) => onChange(moveItem(list, i, d))}
                onRemove={() => onChange(list.filter((_, k) => k !== i))}
              />
            </li>
          ))}
        </ul>
      )}
      {list.length < max && (
        <select
          id={id}
          className={inputClass}
          value=""
          onChange={(e) => {
            if (!e.target.value) return;
            const v = col.idType === 'number' ? Number(e.target.value) : e.target.value;
            onChange([...list, v]);
          }}
        >
          <option value="">+ Add a related {col.singular}…</option>
          {options.map((x) => (
            <option key={String(x.id)} value={String(x.id)}>{getPath(x, 'title') || x.id}</option>
          ))}
        </select>
      )}
    </div>
  );
}

/** One input for one language of a field. */
export function FieldInput({ field, id, value, onChange, collection, allItems, currentId, lang }) {
  switch (field.type) {
    case 'textarea':
      return <textarea id={id} lang={lang} rows={field.name.endsWith('intro') || field.name.endsWith('conclusion') ? 5 : 3} className={inputClass} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'markdown':
      return <MarkdownInput id={id} lang={lang} value={value} onChange={onChange} />;
    case 'date':
      return <input id={id} type="date" className={`${inputClass} max-w-[12rem]`} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return (
        <input
          id={id}
          type="number"
          min="0"
          className={`${inputClass} max-w-[8rem]`}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        />
      );
    case 'select':
      return (
        <select id={id} className={`${inputClass} max-w-sm`} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.required && !value && <option value="">Choose…</option>}
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case 'checkbox':
      return (
        <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-800">
          <input id={id} type="checkbox" className="h-4 w-4 accent-nyati-navy" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          {field.label}
        </label>
      );
    case 'url':
      return <input id={id} type="url" className={inputClass} placeholder="https://" value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'email':
      return <input id={id} type="email" className={`${inputClass} max-w-md`} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'image':
      return <ImageInput id={id} value={value} onChange={onChange} collection={collection} />;
    case 'images':
      return <ImagesInput value={value} onChange={onChange} collection={collection} />;
    case 'file':
      return <FileInput id={id} value={value} onChange={onChange} collection={collection} />;
    case 'files':
      return <FilesInput value={value} onChange={onChange} collection={collection} />;
    case 'lines':
      return <LinesInput id={id} lang={lang} value={value} onChange={onChange} />;
    case 'refs':
      return <RefsInput id={id} value={value} onChange={onChange} collection={collection} allItems={allItems} currentId={currentId} />;
    default:
      return <input id={id} lang={lang} className={inputClass} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

/** A labelled field; bilingual fields get English and Kiswahili side by side. */
export function Field({ field, item, setValue, collection, allItems, currentId }) {
  const label = (
    <>
      {field.label}
      {field.required && <span className="ml-0.5 text-red-700" aria-hidden="true">*</span>}
      {field.required && <span className="sr-only"> (required)</span>}
    </>
  );
  const help = field.help && <p className="mt-1 text-xs text-gray-500">{field.help}</p>;
  const common = { field, collection, allItems, currentId };

  if (field.type === 'checkbox') {
    return (
      <div>
        <FieldInput {...common} id={fieldId(field.name)} value={getPath(item, field.name)} onChange={(v) => setValue(field.name, v)} />
        {help}
      </div>
    );
  }

  if (field.sw) {
    const sw = swPath(field.name);
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-gray-900">{label}</legend>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor={fieldId(field.name)} className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-500">English</label>
            <FieldInput {...common} id={fieldId(field.name)} lang="en" value={getPath(item, field.name)} onChange={(v) => setValue(field.name, v)} />
          </div>
          <div>
            <label htmlFor={fieldId(sw)} className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-500">
              Kiswahili <span className="font-normal normal-case tracking-normal text-gray-400">(optional — English is shown if empty)</span>
            </label>
            <FieldInput {...common} id={fieldId(sw)} lang="sw" value={getPath(item, sw)} onChange={(v) => setValue(sw, v)} />
          </div>
        </div>
        {help}
      </fieldset>
    );
  }

  const groupLike = ['images', 'files', 'lines', 'refs'].includes(field.type);
  return (
    <div>
      {groupLike ? (
        <p className="mb-2 text-sm font-semibold text-gray-900">{label}</p>
      ) : (
        <label htmlFor={fieldId(field.name)} className="mb-1 block text-sm font-semibold text-gray-900">{label}</label>
      )}
      <FieldInput {...common} id={fieldId(field.name)} value={getPath(item, field.name)} onChange={(v) => setValue(field.name, v)} />
      {help}
    </div>
  );
}
