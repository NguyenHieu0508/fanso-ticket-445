import DOMPurify from 'isomorphic-dompurify';

const URL_REGEX = /(((https?:\/\/)|(www\.))[^\s]+)/g;

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: ['a', 'b', 'i', 'u', 'strong', 'em', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'span'],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'class']
};

export function sanitizeHTML(html: string, fallback = ''): string {
  if (!html || html === '<p><br></p>') return fallback;
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}

export function sanitizeAndLinkify(html: string, fallback = ''): string {
  if (!html || html === '<p><br></p>') return fallback;

  const linked = html.replace(URL_REGEX, (url: string) => {
    const escapedUrl = url.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const hrefPattern = new RegExp(`href=["']${escapedUrl}`);
    if (!hrefPattern.test(html)) {
      const hyperlink = url.match('^https?:\\/\\/') ? url : `http://${url}`;
      return `<a href="${hyperlink}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    }
    return url;
  });

  return DOMPurify.sanitize(linked, SANITIZE_CONFIG);
}
