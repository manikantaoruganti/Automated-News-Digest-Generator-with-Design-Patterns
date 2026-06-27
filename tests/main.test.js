import { DigestService } from '../src/services/DigestService.js';
import { ConfigService } from '../src/config/ConfigService.js';
import { NewsApiClient } from '../src/api/NewsApiClient.js';
import { readFile, writeFile, rm, mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testConfigPath = path.resolve(__dirname, '../config.json');
const testOutputPath = path.resolve(__dirname, '../output/test_digest.html');
const testOutputDir = path.dirname(testOutputPath);

// Mock ConfigService to control configuration
jest.mock('../src/config/ConfigService.js', () => {
  const mockConfig = {
    apiKey: 'mock_api_key',
    categories: ['technology', 'business'],
    outputFile: testOutputPath,
  };
  const mockLoadConfig = jest.fn().mockResolvedValue(undefined);
  const mockGetApiKey = jest.fn().mockReturnValue(mockConfig.apiKey);
  const mockGetCategories = jest.fn().mockReturnValue(mockConfig.categories);
  const mockGetOutputFile = jest.fn().mockReturnValue(mockConfig.outputFile);

  class MockConfigService {
    static _instance = null;
    constructor() {
      if (MockConfigService._instance) return MockConfigService._instance;
      MockConfigService._instance = this;
    }
    static getInstance() {
      if (!MockConfigService._instance) {
        MockConfigService._instance = new MockConfigService();
      }
      return MockConfigService._instance;
    }
    loadConfig = mockLoadConfig;
    getApiKey = mockGetApiKey;
    getCategories = mockGetCategories;
    getOutputFile = mockGetOutputFile;
  }
  return { ConfigService: MockConfigService };
});

// Mock NewsApiClient to prevent actual HTTP requests
jest.mock('../src/api/NewsApiClient.js', () => {
  const mockArticles = {
    technology: [
      { title: 'Tech Article 1', url: 'https://tech.com/article1', source: 'TechSource', category: 'technology', publishedAt: '2023-10-26T10:00:00Z' },
      { title: 'Tech Article 2', url: 'https://tech.com/article2', source: 'TechSource', category: 'technology', publishedAt: '2023-10-26T11:00:00Z' },
      { title: 'Tech Article 3', url: 'https://www.tech.com/article1/', source: 'TechSource', category: 'technology', publishedAt: '2023-10-26T12:00:00Z' }, // Duplicate of article 1
    ],
    business: [
      { title: 'Business News 1', url: 'https://biz.com/news1', source: 'BizSource', category: 'business', publishedAt: '2023-10-26T13:00:00Z' },
      { title: 'Business News 2', url: 'https://biz.com/news2', source: 'BizSource', category: 'business', publishedAt: '2023-10-26T14:00:00Z' },
    ],
  };

  class MockNewsApiClient {
    constructor() {
      // Ensure ConfigService is mocked before NewsApiClient is instantiated
      ConfigService.getInstance().getApiKey(); // This will trigger the mock
    }
    fetchArticlesByCategory = jest.fn((category) => {
      return Promise.resolve(mockArticles[category] || []);
    });
  }
  return { NewsApiClient: MockNewsApiClient };
});

describe('Main Application Flow (DigestService)', () => {
  let digestService;
  let mockConfigService;
  let mockNewsApiClient;

  beforeAll(async () => {
    // Ensure output directory exists for tests
    await mkdir(testOutputDir, { recursive: true }).catch(() => {});
  });

  beforeEach(() => {
    digestService = new DigestService();
    mockConfigService = ConfigService.getInstance();
    mockNewsApiClient = new NewsApiClient();
    // Clear mock calls before each test
    mockConfigService.loadConfig.mockClear();
    mockNewsApiClient.fetchArticlesByCategory.mockClear();
  });

  afterEach(async () => {
    // Clean up generated HTML file
    try {
      await rm(testOutputPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn(`Failed to remove test output file: ${error.message}`);
      }
    }
  });

  afterAll(async () => {
    // Clean up output directory
    try {
      await rm(testOutputDir, { recursive: true });
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn(`Failed to remove test output directory: ${error.message}`);
      }
    }
  });

  test('should run the full digest generation pipeline successfully', async () => {
    await digestService.generateDigest();

    // Verify ConfigService was called
    expect(mockConfigService.loadConfig).toHaveBeenCalledTimes(1);
    expect(mockConfigService.getCategories).toHaveBeenCalledTimes(1);
    expect(mockConfigService.getOutputFile).toHaveBeenCalledTimes(1);

    // Verify NewsApiClient was called for each category
    expect(mockNewsApiClient.fetchArticlesByCategory).toHaveBeenCalledTimes(2);
    expect(mockNewsApiClient.fetchArticlesByCategory).toHaveBeenCalledWith('technology');
    expect(mockNewsApiClient.fetchArticlesByCategory).toHaveBeenCalledWith('business');

    // Verify HTML file was created
    const generatedHtml = await readFile(testOutputPath, 'utf8');
    expect(generatedHtml).toBeDefined();

    // Verify HTML content structure
    expect(generatedHtml).toContain('<!DOCTYPE html>');
    expect(generatedHtml).toContain('<html lang="en">');
    expect(generatedHtml).toContain('<head>');
    expect(generatedHtml).toContain('<title>Daily News Digest</title>');
    expect(generatedHtml).toContain('<body>');
    expect(generatedHtml).toContain('<h1>Daily News Digest</h1>');

    // Verify 5 categories (2 actual + 3 empty if not mocked, but here only 2 are fetched)
    // The mockConfigService.getCategories returns ['technology', 'business']
    // So we expect 2 sections based on the mocked categories.
    expect(generatedHtml).toContain('<h2>Technology</h2>');
    expect(generatedHtml).toContain('<h2>Business</h2>');

    // Verify articles are present and deduplicated
    expect(generatedHtml).toContain('<a href="https://tech.com/article1" target="_blank">Tech Article 1</a>'); // Original
    expect(generatedHtml).toContain('<a href="https://tech.com/article2" target="_blank">Tech Article 2</a>');
    expect(generatedHtml).not.toContain('<a href="https://www.tech.com/article1/"'); // Deduplicated

    expect(generatedHtml).toContain('<a href="https://biz.com/news1" target="_blank">Business News 1</a>');
    expect(generatedHtml).toContain('<a href="https://biz.com/news2" target="_blank">Business News 2</a>');

    // Verify total unique articles (3 tech + 2 biz = 5)
    const articleLinkCount = (generatedHtml.match(/<a href="https:\/\/(tech|biz)\.com\/article[0-9]|news[0-9]" target="_blank">/g) || []).length;
    expect(articleLinkCount).toBe(4); // 2 unique tech + 2 unique biz

    expect(generatedHtml).toContain('<footer>');
    expect(generatedHtml).toContain('</body>');
    expect(generatedHtml).toContain('</html>');
  });

  test('should handle API errors gracefully and continue processing other categories', async () => {
    mockNewsApiClient.fetchArticlesByCategory
      .mockImplementationOnce(() => Promise.reject(new Error('API is down for technology')))
      .mockImplementationOnce((category) => Promise.resolve([
        { title: 'Business News 3', url: 'https://biz.com/news3', source: 'BizSource', category: 'business', publishedAt: '2023-10-27T10:00:00Z' }
      ]));

    await digestService.generateDigest();

    const generatedHtml = await readFile(testOutputPath, 'utf8');

    // Technology section should indicate no articles
    expect(generatedHtml).toContain('<h2>Technology</h2>');
    expect(generatedHtml).toContain('<li><p>No articles found for this category.</p></li>');

    // Business section should still have its articles
    expect(generatedHtml).toContain('<h2>Business</h2>');
    expect(generatedHtml).toContain('<a href="https://biz.com/news3" target="_blank">Business News 3</a>');
  });

  test('should generate an empty digest if no articles are fetched', async () => {
    mockNewsApiClient.fetchArticlesByCategory.mockResolvedValue([]); // No articles for any category

    await digestService.generateDigest();

    const generatedHtml = await readFile(testOutputPath, 'utf8');

    expect(generatedHtml).toContain('<h1>Daily News Digest</h1>');
    expect(generatedHtml).toContain('<h2>Technology</h2>');
    expect(generatedHtml).toContain('<li><p>No articles found for this category.</p></li>');
    expect(generatedHtml).toContain('<h2>Business</h2>');
    expect(generatedHtml).toContain('<li><p>No articles found for this category.</p></li>');
    expect(generatedHtml).not.toContain('<a href='); // No article links
  });

  test('should handle file write failures', async () => {
    // Temporarily make output directory unwritable (or mock writeFile)
    // For simplicity, we'll mock writeFile to throw an error
    const originalWriteFile = writeFile;
    const mockWriteFile = jest.fn().mockRejectedValue(new Error('Disk full error'));
    Object.defineProperty(await import('fs/promises'), 'writeFile', { value: mockWriteFile });

    await expect(digestService.generateDigest()).rejects.toThrow(/Failed to write digest to file/);

    // Restore original writeFile
    Object.defineProperty(await import('fs/promises'), 'writeFile', { value: originalWriteFile });
  });
});
