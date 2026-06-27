import { ConfigService } from '../src/config/ConfigService.js';
import { readFile, writeFile, rm } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testConfigPath = path.resolve(__dirname, '../config.json');
const originalConfigPath = path.resolve(__dirname, '../config.json.example');

describe('ConfigService (Singleton Pattern)', () => {
  let originalConfigContent;

  beforeAll(async () => {
    // Backup original config.json if it exists, or config.json.example
    try {
      originalConfigContent = await readFile(testConfigPath, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') {
        originalConfigContent = await readFile(originalConfigPath, 'utf8');
      } else {
        throw error;
      }
    }
  });

  afterEach(async () => {
    // Clean up the test config file
    try {
      await rm(testConfigPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn(`Failed to remove test config.json: ${error.message}`);
      }
    }
    // Reset the singleton instance for each test
    ConfigService._instance = null;
  });

  afterAll(async () => {
    // Restore original config.json
    if (originalConfigContent) {
      await writeFile(testConfigPath, originalConfigContent, 'utf8');
    }
  });

  test('should return the same instance every time (Singleton)', () => {
    const instance1 = ConfigService.getInstance();
    const instance2 = ConfigService.getInstance();
    expect(instance1).toBe(instance2);
  });

  test('should throw an error if constructor is called directly', () => {
    expect(() => new ConfigService()).toThrow("Use ConfigService.getInstance() instead of new ConfigService()");
  });

  test('should load config once and provide correct values', async () => {
    const mockConfig = {
      apiKey: 'test_api_key',
      categories: ['tech', 'sports'],
      outputFile: 'test/output.html'
    };
    await writeFile(testConfigPath, JSON.stringify(mockConfig), 'utf8');

    const configService = ConfigService.getInstance();
    await configService.loadConfig();

    expect(configService.getApiKey()).toBe(mockConfig.apiKey);
    expect(configService.getCategories()).toEqual(mockConfig.categories);
    expect(configService.getOutputFile()).toBe(mockConfig.outputFile);

    // Verify config is loaded only once (subsequent calls should not re-read file)
    const spy = jest.spyOn(configService, 'loadConfig');
    await configService.loadConfig();
    expect(spy).toHaveBeenCalledTimes(1); // Called once by the test, not again by the second call
    spy.mockRestore();
  });

  test('should throw error if config.json is missing', async () => {
    const configService = ConfigService.getInstance();
    await expect(configService.loadConfig()).rejects.toThrow(/Configuration file not found/);
  });

  test('should throw error if config.json is invalid JSON', async () => {
    await writeFile(testConfigPath, '{ "apiKey": "abc", "categories": [', 'utf8');
    const configService = ConfigService.getInstance();
    await expect(configService.loadConfig()).rejects.toThrow(/Invalid JSON in config.json/);
  });

  test('should throw error if apiKey is missing', async () => {
    const mockConfig = {
      categories: ['tech'],
      outputFile: 'test/output.html'
    };
    await writeFile(testConfigPath, JSON.stringify(mockConfig), 'utf8');
    const configService = ConfigService.getInstance();
    await expect(configService.loadConfig()).rejects.toThrow(/apiKey is missing or empty/);
  });

  test('should throw error if categories are missing or empty', async () => {
    const mockConfigEmpty = {
      apiKey: 'test_key',
      categories: [],
      outputFile: 'test/output.html'
    };
    await writeFile(testConfigPath, JSON.stringify(mockConfigEmpty), 'utf8');
    const configServiceEmpty = ConfigService.getInstance();
    await expect(configServiceEmpty.loadConfig()).rejects.toThrow(/categories must be a non-empty array/);

    ConfigService._instance = null; // Reset for next test
    const mockConfigMissing = {
      apiKey: 'test_key',
      outputFile: 'test/output.html'
    };
    await writeFile(testConfigPath, JSON.stringify(mockConfigMissing), 'utf8');
    const configServiceMissing = ConfigService.getInstance();
    await expect(configServiceMissing.loadConfig()).rejects.toThrow(/categories must be a non-empty array/);
  });

  test('should throw error if outputFile is missing', async () => {
    const mockConfig = {
      apiKey: 'test_key',
      categories: ['tech']
    };
    await writeFile(testConfigPath, JSON.stringify(mockConfig), 'utf8');
    const configService = ConfigService.getInstance();
    await expect(configService.loadConfig()).rejects.toThrow(/outputFile is missing or empty/);
  });

  test('should throw error if config not loaded before getting values', () => {
    const configService = ConfigService.getInstance();
    expect(() => configService.getApiKey()).toThrow('Config not loaded. Call loadConfig() first.');
    expect(() => configService.getCategories()).toThrow('Config not loaded. Call loadConfig() first.');
    expect(() => configService.getOutputFile()).toThrow('Config not loaded. Call loadConfig() first.');
  });
});
