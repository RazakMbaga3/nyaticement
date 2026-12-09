import { notFound } from 'next/navigation';
import { buildMetadata } from '@/app/lib/seo';
import { getNewsArticle, newsArticles } from '../newsData';

const plain = (text = '', max = 160) => {
  const s = String(text).replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : s;
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const article = getNewsArticle(parseInt(id, 10));
  if (!article) notFound();
  const image = typeof article.mainImage === 'string' ? `/${article.mainImage.replace(/^\//, '')}` : undefined;
  return buildMetadata({
    path: `/news/${article.id}`,
    title: article.seoTitle || article.title,
    description: plain(article.excerpt),
    image,
    type: 'article',
    publishedTime: article.date,
  });
}

export default function NewsArticleLayout({ children }) {
  return children;
}

// Only articles that exist are served; any other id is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return newsArticles.map((article) => ({ id: String(article.id) }));
}
