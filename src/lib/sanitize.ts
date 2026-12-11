import sanitizeHtml from 'sanitize-html';
export const clean = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ['p','br','h2','h3','h4','ul','ol','li','strong','b','em','i','u','a','table','thead','tbody','tr','th','td','blockquote','hr','span'],
    allowedAttributes: { a: ['href', 'title', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow', target: '_blank' }) },
  });
