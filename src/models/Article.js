/**
 * Represents a news article.
 */
class Article {
  /**
   * @param {string} title - The title of the article.
   * @param {string} url - The URL of the article.
   * @param {string} source - The source/publisher of the article.
   * @param {string} category - The category the article belongs to.
   * @param {string} publishedAt - The publication date/time in ISO 8601 format.
   */
  constructor(title, url, source, category, publishedAt) {
    if (!title || !url || !source || !category || !publishedAt) {
      throw new Error('Article constructor: All fields (title, url, source, category, publishedAt) are required.');
    }

    this.title = title;
    this.url = url;
    this.source = source;
    this.category = category;
    this.publishedAt = publishedAt;
  }
}

export { Article };
