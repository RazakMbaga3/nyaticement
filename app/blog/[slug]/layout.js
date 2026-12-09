import { notFound } from 'next/navigation';
import { buildMetadata } from '@/app/lib/seo';
import { getBlogPosts } from '@/app/lib/content';

// Posts written in the admin. Built-in posts have their own folders under
// /blog, which take precedence over this route.
export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogPosts()
    .filter((post) => !post.builtIn)
    .map((post) => ({ slug: post.slug || post.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPosts().find((p) => !p.builtIn && (p.slug || p.id) === slug);
  if (!post) notFound();
  return buildMetadata({
    path: `/blog/${slug}`,
    title: post.title,
    description: post.excerpt,
    image: post.image,
    type: 'article',
    publishedTime: post.date,
  });
}

export default function BlogSlugLayout({ children }) {
  return children;
}
