'use client';

import Image from 'next/image';
import BlogPost from '@/app/components/BlogPost';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { pick, formatDate } from '@/app/lib/content';
import { BLOG_CATEGORIES, optionLabel } from '@/app/lib/content/collections';
import { renderMarkdown } from '@/app/lib/markdown';

const readTime = (minutes, lang) =>
  minutes ? (lang === 'sw' ? `Dakika ${minutes} za kusoma` : `${minutes} min read`) : undefined;

const toCard = (post, lang) => ({
  title: pick(post, 'title', lang),
  excerpt: pick(post, 'excerpt', lang),
  date: formatDate(post.date, lang),
  category: optionLabel(BLOG_CATEGORIES, post.category, lang),
  slug: `/blog/${post.slug || post.id}`,
  readTime: readTime(post.readTime, lang),
});

export default function BlogPostClient({ post, related }) {
  const { language } = useLanguage();
  const lang = language === 'sw' ? 'sw' : 'en';
  const title = pick(post, 'title', lang);

  return (
    <BlogPost
      title={post.title}
      titleSw={pick(post, 'title', 'sw')}
      date={formatDate(post.date, 'en')}
      dateSw={formatDate(post.date, 'sw')}
      category={optionLabel(BLOG_CATEGORIES, post.category, 'en')}
      categorySw={optionLabel(BLOG_CATEGORIES, post.category, 'sw')}
      readTime={readTime(post.readTime, 'en')}
      readTimeSw={readTime(post.readTime, 'sw')}
      relatedPosts={{ en: related.map((p) => toCard(p, 'en')), sw: related.map((p) => toCard(p, 'sw')) }}
    >
      {post.image && (
        <div className="not-prose my-8 relative aspect-[16/9] w-full overflow-hidden border border-gray-200">
          <Image src={post.image} alt={title} fill priority sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
        </div>
      )}
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(pick(post, 'body', lang) || '') }} />
    </BlogPost>
  );
}
