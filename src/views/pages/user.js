// The page with the email address of a user: GET /users/:ulid (D-45, D-140).
import { html } from '#/lib/html.js';
import { appLayout } from '#/views/layouts/app.js';

/** @param {{ email: string }} data */
export function userPage({ email }) {
  return appLayout(
    { title: 'User' },
    html`<h1>User</h1>
      <p>Email address: ${email}</p>`,
  );
}
