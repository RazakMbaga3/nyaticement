import { SITE_URL, STATIC_ROUTES } from './lib/seo';
import { newsArticles } from './news/newsData';
import { getBlogPosts, getOpenJobs } from './lib/content';

const PRIORITY = { '/': 1.0, '/products': 0.9, '/contact': 0.9, '/distribution': 0.8, '/about/certifications': 0.8 };

export default function sitemap() {
  const now = new Date();
  const pages = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route === '/' ? '' : route}`,
    lastModified: now,
    changeFrequency: route === '/' || route.startsWith('/news') || route === '/tenders' || route === '/careers' ? 'weekly' : 'monthly',
    priority: PRIORITY[route] ?? 0.7,
  }));

  const posts = getBlogPosts().map((post) => ({
    url: `${SITE_URL}/blog/${post.slug || post.id}`,
    lastModified: post.date ? new Date(post.date) : now,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  const news = newsArticles.map((article) => ({
    url: `${SITE_URL}/news/${article.id}`,
    lastModified: article.date ? new Date(article.date) : now,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  const jobs = getOpenJobs().map((job) => ({
    url: `${SITE_URL}/careers/${job.id}`,
    lastModified: job.postedDate ? new Date(job.postedDate) : now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...pages, ...posts, ...news, ...jobs];
}
