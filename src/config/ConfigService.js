import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ConfigService {
  static #instance;
  #config = null;
  #configPath = path.resolve(__dirname, '../../config.json');

  constructor() {
    if (ConfigService.#instance) {
      throw new Error("Use ConfigService.getInstance() instead of new ConfigService()");
    }
  }

  static getInstance() {
    if (!ConfigService.#instance) {
      ConfigService.#instance = new ConfigService();
    }
    return ConfigService.#instance;
  }

  async loadConfig() {
    if (this.#config) {
      return; // Config already loaded
    }

    try {
      const configContent = await readFile(this.#configPath, 'utf8');
      this.#config = JSON.parse(configContent);
      this.#validateConfig();
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`Configuration file not found at ${this.#configPath}. Please create a 'config.json' based on 'config.json.example'.`);
      } else if (error instanceof SyntaxError) {
        throw new Error(`Invalid JSON in config.json: ${error.message}`);
      }
      throw new Error(`Failed to load configuration: ${error.message}`);
    }
  }

  #validateConfig() {
    if (!this.#config.apiKey) {
      throw new Error('Configuration error: "apiKey" is missing or empty in config.json.');
    }
    if (!Array.isArray(this.#config.categories) || this.#config.categories.length === 0) {
      throw new Error('Configuration error: "categories" must be a non-empty array in config.json.');
    }
    if (!this.#config.outputFile) {
      throw new Error('Configuration error: "outputFile" is missing or empty in config.json.');
    }
  }

  getApiKey() {
    if (!this.#config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return this.#config.apiKey;
  }

  getCategories() {
    if (!this.#config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return [...this.#config.categories]; // Return a copy to prevent external modification
  }

  getOutputFile() {
    if (!this.#config) {
      throw new Error('Config not loaded. Call loadConfig() first.');
    }
    return this.#config.outputFile;
  }
}

export { ConfigService };
