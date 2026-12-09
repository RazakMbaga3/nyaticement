'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { getTenders, pick, formatDate, todayISO, isClosed, fileTypeLabel } from '@/app/lib/content';
import { NOTICE_KINDS, optionLabel } from '@/app/lib/content/collections';
import { renderMarkdown } from '@/app/lib/markdown';

const COPY = {
  en: {
    home: 'Home', crumb: 'Tenders & Notices', title: 'Tenders &', highlight: 'Notices',
    intro: 'Procurement opportunities, announcements and public notices from Lake Cement Ltd.',
    all: 'All', ref: 'Ref.', published: 'Published', closes: 'Closes', closedOn: 'Closed',
    open: 'Open', closed: 'Closed', more: 'Show full details', less: 'Hide details', documents: 'Documents',
    emptyTitle: 'Nothing published right now',
    emptyBody: 'There are no tenders or notices at the moment. Please check back later or contact us at',
  },
  sw: {
    home: 'Nyumbani', crumb: 'Zabuni na Matangazo', title: 'Zabuni na', highlight: 'Matangazo',
    intro: 'Fursa za zabuni, matangazo na taarifa kwa umma kutoka Lake Cement Ltd.',
    all: 'Zote', ref: 'Kumb.', published: 'Imetolewa', closes: 'Inafungwa', closedOn: 'Ilifungwa',
    open: 'Wazi', closed: 'Imefungwa', more: 'Onyesha maelezo kamili', less: 'Ficha maelezo', documents: 'Nyaraka',
    emptyTitle: 'Hakuna kilichotangazwa kwa sasa',
    emptyBody: 'Hakuna zabuni wala matangazo kwa sasa. Tafadhali rudi baadaye au wasiliana nasi kupitia',
  },
};

const KIND_PLURAL = {
  en: { tender: 'Tenders', announcement: 'Announcements', notice: 'Notices' },
  sw: { tender: 'Zabuni', announcement: 'Matangazo', notice: 'Taarifa' },
};

function TenderCard({ item, lang, today, defaultOpen }) {
  const c = COPY[lang];
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);
  const body = pick(item, 'body', lang);
  const attachments = (item.attachments || []).filter((a) => a && a.file);
  const closed = today ? isClosed(item.closingDate, today) : false;

  return (
    <article id={item.id} className="scroll-mt-28 bg-white border border-gray-200">
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
          <span className="bg-nyati-navy text-white px-2 py-1 font-semibold uppercase tracking-wider">
            {optionLabel(NOTICE_KINDS, item.kind, lang)}
          </span>
          {item.closingDate && today && (
            <span className={`px-2 py-1 font-semibold uppercase tracking-wider ${closed ? 'bg-gray-100 text-gray-600' : 'bg-nyati-green text-white'}`}>
              {closed ? c.closed : c.open}
            </span>
          )}
          {item.reference && <span className="text-gray-500">{c.ref} {item.reference}</span>}
        </div>

        <h2 className="text-xl font-bold text-nyati-navy">{pick(item, 'title', lang)}</h2>

        <dl className="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-sm text-gray-600">
          <div><dt className="inline">{c.published}: </dt><dd className="inline font-semibold text-gray-800">{formatDate(item.date, lang)}</dd></div>
          {item.closingDate && (
            <div>
              <dt className="inline">{closed ? c.closedOn : c.closes}: </dt>
              <dd className="inline font-semibold text-gray-800">{formatDate(item.closingDate, lang)}</dd>
            </div>
          )}
        </dl>

        {pick(item, 'summary', lang) && <p className="text-gray-700 mt-3 leading-relaxed">{pick(item, 'summary', lang)}</p>}

        {open && body && (
          <div
            className="prose max-w-none text-gray-700 mt-4 pt-4 border-t border-gray-200 prose-headings:text-nyati-navy prose-a:text-nyati-orange-dark"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }}
          />
        )}

        {attachments.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-2">{c.documents}</h3>
            <ul className="flex flex-wrap gap-2">
              {attachments.map((a, i) => (
                <li key={`${a.file}-${i}`}>
                  <a
                    href={a.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-gray-200 hover:border-nyati-orange px-3 py-2 text-sm font-semibold text-nyati-navy transition-colors"
                  >
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {a.label || a.file.split('/').pop()}
                    <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5">{fileTypeLabel(a.file)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {body && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-nyati-navy hover:text-nyati-orange-dark"
          >
            {open ? c.less : c.more}
            <span aria-hidden="true">{open ? '\u2191' : '\u2193'}</span>
          </button>
        )}
      </div>
    </article>
  );
}

export default function TendersPage() {
  const { language } = useLanguage();
  const lang = language === 'sw' ? 'sw' : 'en';
  const c = COPY[lang];
  const [kind, setKind] = useState('all');
  const [today, setToday] = useState(null);
  const [hash, setHash] = useState('');

  useEffect(() => {
    setToday(todayISO());
    const read = () => setHash(decodeURIComponent(window.location.hash.slice(1)));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const all = getTenders();
  const items = kind === 'all' ? all : all.filter((t) => t.kind === kind);
  const kindsInUse = NOTICE_KINDS.filter((k) => all.some((t) => t.kind === k.value));

  return (
    <div className="bg-gray-50">
      <section className="bg-nyati-navy">
        <div className="container mx-auto px-4 max-w-5xl pt-32 pb-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70 mb-4">
            <Link href="/" className="hover:text-white">{c.home}</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">{c.crumb}</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-[0.98]">
            {c.title} <span className="text-nyati-orange">{c.highlight}</span>
          </h1>
          <p className="text-lg text-white/75 mt-5 max-w-2xl">{c.intro}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-5xl py-12">
        {kindsInUse.length > 1 && (
          <div role="group" aria-label={c.crumb} className="flex flex-wrap gap-2 mb-8">
            {[{ value: 'all' }, ...kindsInUse].map((k) => (
              <button
                key={k.value}
                type="button"
                onClick={() => setKind(k.value)}
                aria-pressed={kind === k.value}
                className={`px-5 py-2 text-sm font-medium transition-colors ${kind === k.value ? 'bg-nyati-orange text-white' : 'bg-white border border-gray-200 text-gray-800 hover:bg-gray-100'}`}
              >
                {k.value === 'all' ? c.all : KIND_PLURAL[lang][k.value]}
              </button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <div className="bg-white border border-gray-200 p-8 text-center">
            <h2 className="text-xl font-bold text-nyati-navy mb-2">{c.emptyTitle}</h2>
            <p className="text-gray-600">
              {c.emptyBody}{' '}
              <a href="mailto:info@lakecement.co.tz" className="font-semibold text-nyati-orange-dark hover:underline">info@lakecement.co.tz</a>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((item) => (
              <TenderCard key={item.id} item={item} lang={lang} today={today} defaultOpen={hash === item.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
