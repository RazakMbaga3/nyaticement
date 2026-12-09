'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { getJobs, pick, formatDate, todayISO } from '@/app/lib/content';
import { JOB_TYPES, optionLabel } from '@/app/lib/content/collections';

const COPY = {
  en: {
    title: 'Current Openings',
    intro: 'Positions we are recruiting for now.',
    closes: 'Apply by',
    view: 'View details',
    empty: 'No open positions right now.',
    emptyCta: 'You are welcome to send your CV to',
    positions: (n) => `${n} positions`,
  },
  sw: {
    title: 'Nafasi za Kazi Zilizo Wazi',
    intro: 'Nafasi tunazoajiri kwa sasa.',
    closes: 'Mwisho wa kutuma maombi',
    view: 'Angalia maelezo',
    empty: 'Hakuna nafasi za kazi zilizo wazi kwa sasa.',
    emptyCta: 'Unakaribishwa kutuma CV yako kwa',
    positions: (n) => `Nafasi ${n}`,
  },
};

export default function JobOpenings() {
  const { language } = useLanguage();
  const lang = language === 'sw' ? 'sw' : 'en';
  const c = COPY[lang];
  // "Today" is worked out in the visitor's browser, so a posting disappears on
  // its closing date even if the site has not been rebuilt since.
  const [today, setToday] = useState(null);
  useEffect(() => setToday(todayISO()), []);

  const jobs = getJobs().filter((job) => !today || !job.closingDate || job.closingDate >= today);

  return (
    <section id="openings" className="mt-12 scroll-mt-24" aria-labelledby="openings-title">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-10 h-0.5 bg-nyati-orange" aria-hidden="true" />
        <h2 id="openings-title" className="text-xl md:text-2xl font-bold text-nyati-navy mb-0">{c.title}</h2>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white border border-gray-200 p-6 text-gray-700">
          <p className="font-semibold text-nyati-navy mb-1">{c.empty}</p>
          <p>
            {c.emptyCta}{' '}
            <a href="mailto:career@lakecement.co.tz" className="font-semibold text-nyati-orange-dark hover:underline">
              career@lakecement.co.tz
            </a>
          </p>
        </div>
      ) : (
        <>
          <p className="text-gray-600 mb-4">{c.intro}</p>
          <ul className="divide-y divide-gray-200 border border-gray-200 bg-white">
            {jobs.map((job) => {
              const meta = [
                pick(job, 'department', lang),
                job.location,
                optionLabel(JOB_TYPES, job.employmentType, lang),
                job.positions > 1 ? c.positions(job.positions) : null,
              ].filter(Boolean);
              return (
                <li key={job.id}>
                  <Link
                    href={`/careers/${job.id}`}
                    className="group block p-5 md:p-6 hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-nyati-orange"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-nyati-navy group-hover:text-nyati-orange-dark transition-colors">
                          {pick(job, 'title', lang)}
                        </h3>
                        {meta.length > 0 && (
                          <p className="text-sm text-gray-500 mt-1">{meta.join(' · ')}</p>
                        )}
                        {pick(job, 'summary', lang) && (
                          <p className="text-gray-700 mt-2 text-sm leading-relaxed">{pick(job, 'summary', lang)}</p>
                        )}
                      </div>
                      <div className="md:text-right flex-shrink-0">
                        {job.closingDate && (
                          <p className="text-sm text-gray-600">
                            {c.closes}{' '}
                            <span className="font-semibold text-nyati-navy whitespace-nowrap">{formatDate(job.closingDate, lang)}</span>
                          </p>
                        )}
                        <span className="inline-flex items-center gap-1 mt-2 text-sm font-semibold text-nyati-navy group-hover:text-nyati-orange-dark">
                          {c.view} <span aria-hidden="true">&rarr;</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
