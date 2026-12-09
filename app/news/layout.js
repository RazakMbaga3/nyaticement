import { pageMetadata } from '@/app/lib/seo';

// Applies to /news; category pages and articles override it.
export const metadata = pageMetadata('/news');

export default function NewsLayout({ children }) {
  return <section>{children}</section>;
}
