'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { pick, formatDate, todayISO, isClosed, fileTypeLabel } from '@/app/lib/content';
import { JOB_TYPES, optionLabel } from '@/app/lib/content/collections';
import { renderMarkdown } from '@/app/lib/markdown';

const COPY = {
  en: {
    home: 'Home', careers: 'Careers', department: 'Department', location: 'Location', type: 'Job type',
    positions: 'Positions', posted: 'Posted', closes: 'Applications close',
    closedTitle: 'Applications closed',
    closedBody: 'This position is no longer accepting applications. See our current openings or send your CV for future roles.',
    apply: 'How to apply', emailApply: 'Email your application', onlineApply: 'Apply online',
    emailNote: 'Send your CV and a cover letter to', download: 'Download the job advert',
    back: 'All openings',
  },
  sw: {
    home: 'Nyumbani', careers: 'Ajira', department: 'Idara', location: 'Mahali', type: 'Aina ya ajira',
    positions: 'Nafasi', posted: 'Imetangazwa', closes: 'Mwisho wa maombi',
    closedTitle: 'Maombi yamefungwa',
    closedBody: 'Nafasi hii haipokei maombi tena. Angalia nafasi zilizo wazi au tuma CV yako kwa nafasi zijazo.',
    apply: 'Jinsi ya kuomba', emailApply: 'Tuma maombi kwa barua pepe', onlineApply: 'Omba mtandaoni',
    emailNote: 'Tuma CV yako na barua ya maombi kwa', download: 'Pakua tangazo la kazi',
    back: 'Nafasi zote',
  },
};

const PROSE = 'prose prose-lg max-w-none text-gray-700 prose-headings:text-nyati-navy prose-a:text-nyati-orange-dark';

export default function JobPostingClient({ job }) {
  const { language } = useLanguage();
  const lang = language === 'sw' ? 'sw' : 'en';
  const c = COPY[lang];
  const [today, setToday] = useState(null);
  useEffect(() => setToday(todayISO()), []);
  const closed = today ? isClosed(job.closingDate, today) : false;

  const title = pick(job, 'title', lang);
  const subject = encodeURIComponent(`Application: ${job.title}${job.reference ? ` (${job.reference})` : ''}`);
  const howToApply = pick(job, 'howToApply', lang);

  const facts = [
    [c.department, pick(job, 'department', lang)],
    [c.location, job.location],
    [c.type, optionLabel(JOB_TYPES, job.employmentType, lang)],
    [c.positions, job.positions > 1 ? job.positions : null],
    [c.posted, formatDate(job.postedDate, lang)],
    [c.closes, formatDate(job.closingDate, lang)],
  ].filter(([, v]) => v);

  return (
    <div className="bg-gray-50">
      <section className="bg-nyati-navy">
        <div className="container mx-auto px-4 max-w-5xl pt-28 pb-12">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70 mb-4">
            <Link href="/" className="hover:text-white">{c.home}</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href="/careers" className="hover:text-white">{c.careers}</Link>
          </nav>
          <div className="w-12 h-0.5 bg-nyati-orange mb-4" aria-hidden="true" />
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">{title}</h1>
          {pick(job, 'summary', lang) && (
            <p className="text-lg text-white/80 mt-4 max-w-3xl">{pick(job, 'summary', lang)}</p>
          )}
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-5xl py-12">
        {closed && (
          <div role="status" className="mb-8 border-l-4 border-nyati-orange bg-white border border-gray-200 p-5">
            <p className="font-bold text-nyati-navy">{c.closedTitle}</p>
            <p className="text-gray-700 mt-1">{c.closedBody}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <article className="lg:col-span-2 bg-white border border-gray-200 p-6 md:p-8">
            <div className={PROSE} dangerouslySetInnerHTML={{ __html: renderMarkdown(pick(job, 'body', lang) || '') }} />
          </article>

          <aside className="space-y-6">
            <dl className="bg-white border border-gray-200 divide-y divide-gray-200">
              {facts.map(([label, value]) => (
                <div key={label} className="px-5 py-3">
                  <dt className="text-xs uppercase tracking-wider text-gray-500">{label}</dt>
                  <dd className="font-semibold text-nyati-navy mt-0.5">{value}</dd>
                </div>
              ))}
            </dl>

            {!closed && (
              <div className="bg-white border border-gray-200 border-t-2 border-t-nyati-orange p-5">
                <h2 className="text-lg font-bold text-nyati-navy mb-3">{c.apply}</h2>
                {howToApply && (
                  <div
                    className="prose prose-sm max-w-none text-gray-700 mb-4 prose-a:text-nyati-orange-dark"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(howToApply) }}
                  />
                )}
                {job.applyEmail && (
                  <>
                    <p className="text-sm text-gray-700 mb-3">
                      {c.emailNote}{' '}
                      <span className="font-semibold text-nyati-navy break-all">{job.applyEmail.split(',').join(', ')}</span>
                    </p>
                    <a
                      href={`mailto:${job.applyEmail}?subject=${subject}`}
                      className="block text-center bg-nyati-navy hover:bg-nyati-navy/90 text-white font-semibold px-5 py-3 transition-colors"
                    >
                      {c.emailApply}
                    </a>
                  </>
                )}
                {job.applyUrl && (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block text-center border border-nyati-navy text-nyati-navy hover:bg-nyati-navy hover:text-white font-semibold px-5 py-3 transition-colors"
                  >
                    {c.onlineApply}
                  </a>
                )}
              </div>
            )}

            {job.attachment && (
              <a
                href={job.attachment}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between bg-white border border-gray-200 hover:border-nyati-orange p-4 text-nyati-navy font-semibold transition-colors"
              >
                <span>{c.download}</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1">{fileTypeLabel(job.attachment)}</span>
              </a>
            )}

            <Link href="/careers#openings" className="inline-flex items-center gap-1 text-sm font-semibold text-nyati-navy hover:text-nyati-orange-dark">
              <span aria-hidden="true">&larr;</span> {c.back}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
