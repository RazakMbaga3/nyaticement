import { pageMetadata } from '@/app/lib/seo';

// Applies to /blog; each post's own layout overrides it.
export const metadata = pageMetadata('/blog');

export default function BlogLayout({ children }) {
  return children;
}
