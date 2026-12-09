import { pageMetadata } from '@/app/lib/seo';

export const metadata = pageMetadata('/products');

export default function ProductsLayout({ children }) {
  return children;
}
