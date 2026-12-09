import { SITE_URL, STATIC_ROUTES } from './lib/seo';
import { newsArticles } from './news/newsData';

const BLOG_POSTS = [
  'building-your-dream-home',
  'compressive-strength-testing',
  'concrete-curing',
  'monsoon-construction',
  'tanzania-infrastructure-boom',
  'understanding-cement-grades',
  'water-cement-ratio',
];

const PRIORITY = { '/': 1.0, '/products': 0.9, '/contact': 0.9, '/distribution': 0.8, '/about/certifications': 0.8 };

export default function sitemap() {
  const now = new Date();
  const pages = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route === '/' ? '' : route}`,
    lastModified: now,
    changeFrequency: route === '/' || route.startsWith('/news') ? 'weekly' : 'monthly',
    priority: PRIORITY[route] ?? 0.7,
  }));

  const posts = BLOG_POSTS.map((slug) => ({
    url: `${SITE_URL}/blog/${slug}`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  const news = newsArticles.map((article) => ({
    url: `${SITE_URL}/news/${article.id}`,
    lastModified: article.date ? new Date(article.date) : now,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  return [...pages, ...posts, ...news];
}
