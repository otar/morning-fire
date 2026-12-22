// The error page: a small page with the status, in the layout (D-42, D-140). `title` is the status
// and its text, for example "404 Not Found". For status 400, `errors` gives the fields that are not
// valid (D-136).
import { html } from '#/lib/html.js';
import { appLayout } from '#/views/layouts/app.js';
import { fieldErrors } from '#/views/partials/fieldErrors.js';

/**
 * @param {{
 *   title: string,
 *   detail: string,
 *   errors?: { path: (string | number)[], message: string }[],
 * }} data
 */
export function errorPage({ title, detail, errors = [] }) {
  return appLayout(
    { title },
    html`<h1>${title}</h1>
      <p>${detail}</p>
      ${fieldErrors({ errors })}`,
  );
}
