import { ConfigService } from '../config/ConfigService.js';
import { Article } from '../models/Article.js';

class NewsApiClient {
  #apiKey;
  #baseUrl = 'https://newsapi.org/v2/top-headlines';

  constructor() {
    const configService = ConfigService.getInstance();
    this.#apiKey = configService.getApiKey();
    if (!this.#apiKey) {
      throw new Error('NewsApiClient: API key is not configured.');
    }
  }

  async fetchArticlesByCategory(category) {
    const url = new URL(this.#baseUrl);
    url.searchParams.append('category', category);
    url.searchParams.append('language', 'en');
    url.searchParams.append('pageSize', '100'); // Fetch a reasonable number to allow for deduplication
    url.searchParams.append('apiKey', this.#apiKey);

    try {
      const response = await fetch(url, { timeout: 10000 }); // 10 second timeout
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown API error' }));
        throw new Error(`API request failed for category '${category}': ${response.status} ${response.statusText} - ${errorData.message || 'No specific error message.'}`);
      }

      const data = await response.json();
      if (!data.articles || data.articles.length === 0) {
        console.warn(`No articles found for category: ${category}`);
        return [];
      }

      return data.articles
        .filter(article => article.title && article.url && article.source?.name && article.publishedAt)
        .map(article => new Article(
          article.title,
          article.url,
          article.source.name,
          category,
          article.publishedAt
        ));
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error(`API request timed out for category '${category}'.`);
      }
      throw new Error(`Failed to fetch articles for category '${category}': ${error.message}`);
    }
  }
}

export { NewsApiClient };
