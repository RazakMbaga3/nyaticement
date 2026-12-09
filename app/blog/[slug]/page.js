import { notFound } from 'next/navigation';
import { getBlogPosts } from '@/app/lib/content';
import BlogPostClient from './BlogPostClient';

export default async function BlogSlugPage({ params }) {
  const { slug } = await params;
  const posts = getBlogPosts();
  const post = posts.find((p) => !p.builtIn && (p.slug || p.id) === slug);
  if (!post) notFound();

  // Prefer posts in the same category, then the most recent others.
  const others = posts.filter((p) => p.id !== post.id);
  const related = [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, 3);

  return <BlogPostClient post={post} related={related} />;
}
