import { pageMetadata } from '@/app/lib/seo';

export const metadata = pageMetadata('/');

export default function HomeLayout({ children }) {
  return children;
}
