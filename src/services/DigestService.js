import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { ConfigService } from '../config/ConfigService.js';
import { NewsApiClient } from '../api/NewsApiClient.js';
import { HTMLBuilder } from '../builders/HTMLBuilder.js';
import { deduplicateArticles } from '../utils/deduplicate.js';

class DigestService {
  #configService;
  #newsApiClient;

  constructor() {
    this.#configService = ConfigService.getInstance();
    this.#newsApiClient = new NewsApiClient();
  }

  async generateDigest() {
    await this.#configService.loadConfig();

    const categories = this.#configService.getCategories();
    const outputFile = this.#configService.getOutputFile();

    let allArticles = [];
    const articlesByCategory = {};

    console.log('Fetching articles...');
    for (const category of categories) {
      try {
        const fetchedArticles = await this.#newsApiClient.fetchArticlesByCategory(category);
        allArticles.push(...fetchedArticles);
        console.log(`Fetched ${fetchedArticles.length} articles for category: ${category}`);
      } catch (error) {
        console.error(`Error fetching articles for category '${category}': ${error.message}`);
      }
    }

    if (allArticles.length === 0) {
      console.warn('No articles were fetched across all categories. Generating an empty digest.');
    }

    console.log(`Total articles fetched: ${allArticles.length}`);

    const uniqueArticles = deduplicateArticles(allArticles);
    console.log(`Total unique articles after deduplication: ${uniqueArticles.length}`);

    // Group unique articles by category
    for (const category of categories) {
      articlesByCategory[category] = uniqueArticles.filter(article => article.category === category);
    }

    const htmlBuilder = new HTMLBuilder();
    htmlBuilder.addHeader('Daily News Digest');

    for (const category of categories) {
      htmlBuilder.addSection(category, articlesByCategory[category]);
    }

    htmlBuilder.addFooter();

    const htmlContent = htmlBuilder.build();

    const outputDirPath = path.dirname(outputFile);
    try {
      await mkdir(outputDirPath, { recursive: true });
      await writeFile(outputFile, htmlContent, 'utf8');
      console.log(`News digest successfully written to: ${outputFile}`);
    } catch (error) {
      throw new Error(`Failed to write digest to file '${outputFile}': ${error.message}`);
    }
  }
}

export { DigestService };
