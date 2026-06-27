import { normalizeUrl } from './normalizeUrl.js';

/**
 * Deduplicates a list of articles based on their normalized URLs.
 * @param {Array<import('../models/Article.js').Article>} articles - An array of article objects.
 * @returns {Array<import('../models/Article.js').Article>} A new array containing only unique articles.
 */
function deduplicateArticles(articles) {
  const seenUrls = new Set();
  const uniqueArticles = [];

  for (const article of articles) {
    const normalized = normalizeUrl(article.url);
    if (!seenUrls.has(normalized)) {
      seenUrls.add(normalized);
      uniqueArticles.push(article);
    }
  }
  return uniqueArticles;
}

export { deduplicateArticles };
