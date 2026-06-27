/**
 * Normalizes a URL string for consistent comparison.
 * - Converts to lowercase.
 * - Removes 'http://' or 'https://' prefixes.
 * - Removes 'www.' prefix.
 * - Removes trailing slashes.
 * @param {string} url - The URL string to normalize.
 * @returns {string} The normalized URL string.
 */
function normalizeUrl(url) {
  if (typeof url !== 'string') {
    return '';
  }
  let normalized = url.toLowerCase();

  // Remove http:// or https://
  normalized = normalized.replace(/^(https?:\/\/)/, '');

  // Remove www.
  normalized = normalized.replace(/^www\./, '');

  // Remove trailing slash
  normalized = normalized.replace(/\/$/, '');

  return normalized;
}

export { normalizeUrl };
