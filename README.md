# Automated News Digest Generator

## Project Overview

This project implements a command-line application that automatically generates a personalized news digest in HTML format. It fetches articles from a news API across multiple categories, deduplicates them, and then compiles them into a structured HTML file. The application is built with a focus on modularity, clean architecture, and adherence to design patterns like Singleton and Builder.

## Architecture

The application follows a layered architecture to ensure separation of concerns and maintainability:

*   **`config/`**: Handles application configuration using the Singleton pattern.
*   **`api/`**: Manages interactions with external news APIs.
*   **`models/`**: Defines data structures for articles.
*   **`utils/`**: Provides utility functions for URL normalization and deduplication.
*   **`builders/`**: Implements the Builder pattern for constructing the HTML output.
*   **`services/`**: Orchestrates the main business logic, fetching, processing, and generating the digest.
*   **`src/index.js`**: The main entry point for the application.

## Singleton Pattern Explanation

The `ConfigService` utilizes the Singleton pattern. This ensures that only one instance of the configuration service exists throughout the application's lifecycle. This is crucial for managing global application settings like API keys and output paths consistently, preventing multiple, potentially conflicting, configurations from being loaded.

**Key characteristics:**
*   **Private Constructor**: Prevents direct instantiation from outside the class.
*   **Static Instance**: Holds the single instance of the class.
*   **Static `getInstance()` Method**: Provides a global access point to the single instance, creating it if it doesn't already exist.

## Builder Pattern Explanation

The `HTMLBuilder` implements the Builder pattern. This pattern is used to construct a complex object (in this case, an HTML string) step-by-step. It separates the construction of a complex object from its representation, allowing the same construction process to create different representations. This makes the HTML generation process more readable, flexible, and easier to manage, especially when dealing with varying sections or dynamic content.

**Key characteristics:**
*   **Step-by-step construction**: Methods like `addHeader()`, `addSection()`, `addFooter()` incrementally build the HTML.
*   **`build()` method**: Returns the final constructed HTML string.
*   **Clear separation**: The builder logic is distinct from the actual HTML content.

## Project Structure

```
automated-news-digest/
│
├── package.json
├── README.md
├── config.json.example
├── .gitignore
│
├── src/
│   │
│   ├── index.js
│   │
│   ├── config/
│   │      ConfigService.js
│   │
│   ├── api/
│   │      NewsApiClient.js
│   │
│   ├── builders/
│   │      HTMLBuilder.js
│   │
│   ├── services/
│   │      DigestService.js
│   │
│   ├── utils/
│   │      deduplicate.js
│   │      normalizeUrl.js
│   │
│   └── models/
│          Article.js
│
├── output/
│
└── tests/
       ConfigService.test.js
       HTMLBuilder.test.js
       deduplication.test.js
       main.test.js
```

## Setup

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd automated-news-digest
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

### Configuration

1.  Create a `config.json` file in the root directory by copying `config.json.example`:
    ```bash
    cp config.json.example config.json
    ```
2.  Edit `config.json` with your API key and desired categories:

    ```json
    {
      "apiKey": "YOUR_NEWSAPI_KEY",
      "categories": [
        "technology",
        "business",
        "science",
        "health",
        "sports"
      ],
      "outputFile": "output/digest.html"
    }
    ```

### API Key Setup

This application uses the NewsAPI. You will need to obtain a free API key from [NewsAPI.org](https://newsapi.org/). Once you have your key, replace `"YOUR_NEWSAPI_KEY"` in `config.json` with your actual key.

## Running Application

To generate the news digest:

```bash
npm start
```

This will execute the entire pipeline, fetch articles, process them, and write the HTML output to the path specified in `config.json` (default: `output/digest.html`).

## Running Tests

To run all unit and integration tests:

```bash
npm test
```

## Output Example

After running `npm start`, an HTML file (e.g., `output/digest.html`) will be generated. Its structure will be similar to this:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daily News Digest</title>
    <style>
        body { font-family: 'Inter', sans-serif; margin: 20px; background-color: #171717; color: #FFFFFF; }
        h1 { color: #9E7FFF; text-align: center; margin-bottom: 40px; font-size: 2.8em; }
        h2 { color: #38bdf8; border-bottom: 2px solid #2F2F2F; padding-bottom: 10px; margin-top: 30px; font-size: 1.8em; }
        ul { list-style-type: none; padding: 0; }
        li { background-color: #262626; margin-bottom: 12px; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2); transition: transform 0.2s ease-in-out; }
        li:hover { transform: translateY(-3px); }
        a { text-decoration: none; color: #f472b6; font-weight: bold; display: block; font-size: 1.1em; }
        a:hover { text-decoration: underline; color: #ff99cc; }
        p { color: #A3A3A3; font-size: 0.9em; margin-top: 5px; }
        footer { text-align: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #2F2F2F; color: #A3A3A3; font-size: 0.8em; }
    </style>
</head>
<body>
    <h1>Daily News Digest</h1>

    <section>
        <h2>Technology</h2>
        <ul>
            <li>
                <a href="https://example.com/tech-article-1" target="_blank">Tech Article Title 1</a>
                <p>Source: TechCrunch | Published: 2023-10-27T10:00:00Z</p>
            </li>
            <!-- More articles -->
        </ul>
    </section>

    <!-- ... other categories ... -->

    <footer>
        <p>Generated by Automated News Digest Generator &copy; 2025</p>
    </footer>
</body>
</html>
```

## Folder Structure

The project adheres to the specified folder structure, ensuring a clear separation of concerns and logical organization of files.

## Design Decisions

*   **ES Modules**: Utilized for modern JavaScript module management.
*   **Native Fetch API**: Chosen for HTTP requests to avoid external dependencies where possible.
*   **`fs/promises`**: Used for asynchronous file system operations, promoting cleaner async/await syntax.
*   **SOLID Principles**: Applied where relevant, e.g., Single Responsibility Principle (SRP) for classes and modules.
*   **Error Handling**: Robust `try-catch` blocks and meaningful console messages are implemented throughout the application to guide the user in case of issues.
*   **No Frontend Framework**: Adhering to the requirement, the HTML is generated purely server-side.
*   **No Database**: All data is fetched dynamically and processed in-memory.

## Deduplication Strategy

Articles are deduplicated based on their URLs. A `normalizeUrl` utility function processes URLs by:
1.  Converting to lowercase.
2.  Removing `http://` or `https://` prefixes.
3.  Removing `www.` prefix.
4.  Removing trailing slashes.

The `deduplicate` utility then uses a `Set` to store these normalized URLs, ensuring that only unique articles are included in the final digest.

## Mock Testing

For `main.test.js`, the `NewsApiClient` is mocked using `jest.mock()`. This prevents actual HTTP requests during testing, making tests faster, more reliable, and independent of external API availability. Predefined article data is used to simulate API responses, allowing the test to focus solely on the application's internal logic for processing and HTML generation.

## Troubleshooting

*   **`config.json` not found**: Ensure `config.json` exists in the root directory and is correctly named.
*   **Missing API Key**: Verify that `apiKey` in `config.json` is populated with a valid NewsAPI key.
*   **API Rate Limits**: If you encounter `429 Too Many Requests` errors, you might be hitting NewsAPI's rate limits. Wait a few minutes before trying again or consider upgrading your API plan if you need higher limits.
*   **Network Issues**: Check your internet connection if API requests fail with network-related errors.
*   **Output Directory**: The application automatically creates the `output` directory. If there are permission issues, ensure the Node.js process has write access to the project root.
