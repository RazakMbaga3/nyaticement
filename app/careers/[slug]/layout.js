import { notFound } from 'next/navigation';
import { buildMetadata } from '@/app/lib/seo';
import { getJobs } from '@/app/lib/content';

export const dynamicParams = false;

export function generateStaticParams() {
  return getJobs().map((job) => ({ slug: job.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const job = getJobs().find((j) => j.id === slug);
  if (!job) notFound();
  return buildMetadata({
    path: `/careers/${job.id}`,
    title: `${job.title} – Careers`,
    description: job.summary,
  });
}

export default function JobLayout({ children }) {
  return children;
}
