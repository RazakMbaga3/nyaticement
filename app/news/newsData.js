// News articles are edited in the website admin (/admin/news) and stored in
// content/news.json. Only published articles are exposed to the site.
import { getNews } from '@/app/lib/content';

const newsArticles = getNews();

function getNewsArticle(id) {
  return newsArticles.find(article => article.id.toString() === id.toString());
}

// Function to get article content based on language
function getLocalizedArticleContent(article, language) {
  if (!article) return null;
  
  // Create a localized version of the article
  const localizedArticle = { ...article };
  
  // Apply language-specific content if available
  if (language === 'sw') {
    // Use Swahili versions if available, otherwise fallback to English
    localizedArticle.title = article.title_sw || article.title;
    localizedArticle.excerpt = article.excerpt_sw || article.excerpt;
    localizedArticle.author = article.author_sw || article.author;
    
    // Handle fullContent if it exists
    if (article.fullContent) {
      localizedArticle.fullContent = { ...article.fullContent };
      
      // Handle intro
      if (article.fullContent.intro_sw) {
        localizedArticle.fullContent.intro = article.fullContent.intro_sw;
      }
      
      // Handle paragraphs
      if (article.fullContent.paragraphs_sw) {
        localizedArticle.fullContent.paragraphs = article.fullContent.paragraphs_sw;
      }
      
      // Handle quote if it exists
      if (article.fullContent.quote) {
        localizedArticle.fullContent.quote = { ...article.fullContent.quote };
        
        if (article.fullContent.quote.text_sw) {
          localizedArticle.fullContent.quote.text = article.fullContent.quote.text_sw;
        }
        
        if (article.fullContent.quote.author_sw) {
          localizedArticle.fullContent.quote.author = article.fullContent.quote.author_sw;
        }
      }
      
      // Handle additional content
      if (article.fullContent.additionalContent_sw) {
        localizedArticle.fullContent.additionalContent = article.fullContent.additionalContent_sw;
      }
      
      // Handle conclusion
      if (article.fullContent.conclusion_sw) {
        localizedArticle.fullContent.conclusion = article.fullContent.conclusion_sw;
      }
    }
  }
  
  return localizedArticle;
}

function getRelatedArticles(currentArticleId, count = 3) {
  // First try to get related articles specified by the current article
  const currentArticle = getNewsArticle(currentArticleId);
  if (currentArticle && currentArticle.relatedArticles && currentArticle.relatedArticles.length > 0) {
    // Filter out any related article IDs that don't exist and limit to count
    return currentArticle.relatedArticles
      .map(id => newsArticles.find(article => article.id === id))
      .filter(article => article !== undefined)
      .slice(0, count);
  }
  
  // Fallback: get random articles in the same category, excluding the current one
  const sameCategory = newsArticles
    .filter(article => article.id !== currentArticleId && 
                     article.category === currentArticle.category);
  
  // If there are no articles in the same category, get any other articles
  const otherArticles = newsArticles
    .filter(article => article.id !== currentArticleId);
    // Choose from same category if available, otherwise from other articles
  const pool = sameCategory.length > 0 ? sameCategory : otherArticles;
  
  // Shuffle the pool and pick the first 'count' articles
  return [...pool]
    .sort(() => 0.5 - Math.random())
    .slice(0, count);
}

// Export the news articles
export { newsArticles, getNewsArticle, getRelatedArticles, getLocalizedArticleContent };
