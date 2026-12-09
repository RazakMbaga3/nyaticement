// Public read access to the content edited in /admin. The JSON files are
// bundled at build time; every admin save commits to the repo and triggers a
// new deployment, so these imports are always the published state.
import newsData from '@/content/news.json';
import jobsData from '@/content/jobs.json';
import blogData from '@/content/blog.json';
import tendersData from '@/content/tenders.json';
import certificatesData from '@/content/certificates.json';
import documentsData from '@/content/documents.json';
import { getPath, swPath, isEmpty, isPublished } from './collections';

const published = (list) => (Array.isArray(list) ? list.filter(isPublished) : []);
const byDateDesc = (field) => (a, b) => String(b[field] || '').localeCompare(String(a[field] || ''));

export const getNews = () => published(newsData);
export const getJobs = () => published(jobsData).sort(byDateDesc('postedDate'));
export const getBlogPosts = () => published(blogData).sort(byDateDesc('date'));
export const getTenders = () => published(tendersData).sort(byDateDesc('date'));
export const getCertificates = () => published(certificatesData);
export const getDocuments = () => published(documentsData);

/** Today's date as YYYY-MM-DD in the visitor's (or server's) local time. */
export function todayISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Jobs still accepting applications on `today` (YYYY-MM-DD). */
export function getOpenJobs(today = todayISO()) {
  return getJobs().filter((job) => !job.closingDate || job.closingDate >= today);
}

export const isClosed = (closingDate, today = todayISO()) => !!closingDate && closingDate < today;

/** The Swahili twin of a field when lang is 'sw' and it is filled in, else English. */
export function pick(item, name, lang = 'en') {
  if (!item) return undefined;
  if (lang === 'sw') {
    const sw = getPath(item, swPath(name));
    if (!isEmpty(sw)) return sw;
  }
  return getPath(item, name);
}

/** Formats YYYY-MM-DD for display without timezone drift. */
export function formatDate(iso, lang = 'en', options = { year: 'numeric', month: 'long', day: 'numeric' }) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return String(iso);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', { ...options, timeZone: 'UTC' });
}

/** A short "PDF" / "JPG" label from a file path. */
export function fileTypeLabel(path = '') {
  const m = String(path).match(/\.([a-z0-9]+)(?:[?#].*)?$/i);
  return m ? m[1].toUpperCase() : 'FILE';
}
