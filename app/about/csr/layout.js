import { pageMetadata } from '@/app/lib/seo';

export const metadata = pageMetadata('/about/csr');

export default function CsrLayout({ children }) {
  return children;
}
