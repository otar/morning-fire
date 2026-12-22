// The layout of each page and of each error page (D-140). It makes the full HTML document: the
// element head, and the content in the element main. A project adds its header, its links, its
// style sheet, and its icon here.
import { html } from '#/lib/html.js';

/**
 * @param {{ title: string }} options
 * @param {unknown} content
 */
export function appLayout({ title }, content) {
  return html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
      </head>
      <body>
        <main>${content}</main>
      </body>
    </html> `;
}
