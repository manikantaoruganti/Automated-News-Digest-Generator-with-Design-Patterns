import { normalizeUrl } from '../src/utils/normalizeUrl.js';
import { deduplicateArticles } from '../src/utils/deduplicate.js';
import { Article } from '../src/models/Article.js';

describe('URL Normalization', () => {
  test('should convert URL to lowercase', () => {
    expect(normalizeUrl('HTTP://EXAMPLE.COM/PATH')).toBe('example.com/path');
  });

  test('should remove http:// prefix', () => {
    expect(normalizeUrl('http://example.com/path')).toBe('example.com/path');
  });

  test('should remove https:// prefix', () => {
    expect(normalizeUrl('https://example.com/path')).toBe('example.com/path');
  });

  test('should remove www. prefix', () => {
    expect(normalizeUrl('www.example.com/path')).toBe('example.com/path');
  });

  test('should remove trailing slash', () => {
    expect(normalizeUrl('example.com/path/')).toBe('example.com/path');
  });

  test('should handle multiple transformations', () => {
    expect(normalizeUrl('HTTPS://WWW.EXAMPLE.COM/PATH/TO/PAGE/')).toBe('example.com/path/to/page');
  });

  test('should handle URLs without prefixes or trailing slashes', () => {
    expect(normalizeUrl('example.com/path')).toBe('example.com/path');
  });

  test('should handle root domain URLs', () => {
    expect(normalizeUrl('https://www.example.com')).toBe('example.com');
    expect(normalizeUrl('example.com/')).toBe('example.com');
  });

  test('should handle complex URLs with query parameters', () => {
    expect(normalizeUrl('https://www.example.com/path?query=param&id=123')).toBe('example.com/path?query=param&id=123');
  });

  test('should return empty string for non-string input', () => {
    expect(normalizeUrl(null)).toBe('');
    expect(normalizeUrl(undefined)).toBe('');
    expect(normalizeUrl(123)).toBe('');
    expect(normalizeUrl({})).toBe('');
  });
});

describe('Article Deduplication', () => {
  const baseArticle = {
    title: 'Test Article',
    source: 'Test Source',
    category: 'Technology',
    publishedAt: '2023-01-01T00:00:00Z'
  };

  test('should remove exact duplicate URLs', () => {
    const articles = [
      new Article('Title 1', 'https://example.com/article1', 'Source A', 'Tech', '2023-01-01T00:00:00Z'),
      new Article('Title 2', 'https://example.com/article1', 'Source A', 'Tech', '2023-01-01T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
    expect(unique[0].url).toBe('https://example.com/article1');
  });

  test('should remove duplicates with different protocols', () => {
    const articles = [
      new Article('Title 1', 'http://example.com/article2', 'Source B', 'Business', '2023-01-02T00:00:00Z'),
      new Article('Title 2', 'https://example.com/article2', 'Source B', 'Business', '2023-01-02T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
    expect(unique[0].url).toBe('http://example.com/article2'); // Keeps the first encountered
  });

  test('should remove duplicates with and without www.', () => {
    const articles = [
      new Article('Title 1', 'https://www.example.com/article3', 'Source C', 'Science', '2023-01-03T00:00:00Z'),
      new Article('Title 2', 'https://example.com/article3', 'Source C', 'Science', '2023-01-03T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
    expect(unique[0].url).toBe('https://www.example.com/article3');
  });

  test('should remove duplicates with and without trailing slash', () => {
    const articles = [
      new Article('Title 1', 'https://example.com/article4/', 'Source D', 'Health', '2023-01-04T00:00:00Z'),
      new Article('Title 2', 'https://example.com/article4', 'Source D', 'Health', '2023-01-04T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
    expect(unique[0].url).toBe('https://example.com/article4/');
  });

  test('should remove duplicates with mixed casing', () => {
    const articles = [
      new Article('Title 1', 'https://example.com/Article5', 'Source E', 'Sports', '2023-01-05T00:00:00Z'),
      new Article('Title 2', 'https://example.com/article5', 'Source E', 'Sports', '2023-01-05T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
    expect(unique[0].url).toBe('https://example.com/Article5');
  });

  test('should keep all unique articles', () => {
    const articles = [
      new Article('Title 1', 'https://example.com/unique1', 'Source A', 'Tech', '2023-01-01T00:00:00Z'),
      new Article('Title 2', 'https://example.com/unique2', 'Source B', 'Business', '2023-01-02T00:00:00Z'),
      new Article('Title 3', 'https://example.com/unique3', 'Source C', 'Science', '2023-01-03T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(3);
  });

  test('should handle an empty array', () => {
    const articles = [];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(0);
  });

  test('should handle an array with one article', () => {
    const articles = [
      new Article('Title 1', 'https://example.com/single', 'Source A', 'Tech', '2023-01-01T00:00:00Z')
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(1);
  });

  test('should handle a complex mix of duplicates', () => {
    const articles = [
      new Article('Article A', 'http://a.com/path', 'S1', 'C1', '2023-01-01T00:00:00Z'),
      new Article('Article B', 'https://www.a.com/path/', 'S2', 'C1', '2023-01-02T00:00:00Z'), // Duplicate of A
      new Article('Article C', 'https://b.com/page', 'S3', 'C2', '2023-01-03T00:00:00Z'),
      new Article('Article D', 'http://b.com/page/', 'S4', 'C2', '2023-01-04T00:00:00Z'), // Duplicate of C
      new Article('Article E', 'https://c.com/item', 'S5', 'C3', '2023-01-05T00:00:00Z'),
      new Article('Article F', 'https://c.com/item?id=1', 'S6', 'C3', '2023-01-06T00:00:00Z') // Not a duplicate (query param)
    ];
    const unique = deduplicateArticles(articles);
    expect(unique.length).toBe(4);
    expect(unique.map(a => a.url)).toEqual([
      'http://a.com/path',
      'https://b.com/page',
      'https://c.com/item',
      'https://c.com/item?id=1'
    ]);
  });
});
