import { notFound } from 'next/navigation';
import { getJobs } from '@/app/lib/content';
import { SITE_URL } from '@/app/lib/seo';
import { renderMarkdown } from '@/app/lib/markdown';
import JobPostingClient from './JobPostingClient';

const EMPLOYMENT_TYPE = {
  'full-time': 'FULL_TIME',
  contract: 'CONTRACTOR',
  'part-time': 'PART_TIME',
  internship: 'INTERN',
};

export default async function JobPage({ params }) {
  const { slug } = await params;
  const job = getJobs().find((j) => j.id === slug);
  if (!job) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: renderMarkdown(job.body || job.summary || ''),
    datePosted: job.postedDate,
    ...(job.closingDate ? { validThrough: `${job.closingDate}T23:59:59+03:00` } : {}),
    ...(EMPLOYMENT_TYPE[job.employmentType] ? { employmentType: EMPLOYMENT_TYPE[job.employmentType] } : {}),
    ...(job.positions ? { totalJobOpenings: job.positions } : {}),
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Lake Cement Ltd',
      sameAs: SITE_URL,
      logo: `${SITE_URL}/images/favicon/web-app-manifest-512x512.png`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(job.location ? { streetAddress: job.location } : {}),
        addressLocality: 'Dar es Salaam',
        addressCountry: 'TZ',
      },
    },
    url: `${SITE_URL}/careers/${job.id}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <JobPostingClient job={job} />
    </>
  );
}
