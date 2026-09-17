/**
 * Sanitizes and beautifies raw HTML from Wikipedia's parse API
 * to be suitable for react-native-render-html rendering.
 */
export function sanitizeWikiHtml(rawHtml: string): string {
  let html = rawHtml;

  // Absolutize all protocol-relative links (// → https://)
  html = html.replace(/href="\/\//g, 'href="https://');
  html = html.replace(/src="\/\//g, 'src="https://');

  // Remove srcset as it can sometimes cause scaling issues on mobile WebViews
  html = html.replace(/\s*srcset="[^"]*"/g, '');

  return html;
}
