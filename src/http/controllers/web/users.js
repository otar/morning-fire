// The web controllers of the users (D-45, D-47). A web controller returns an HTML page. It escapes
// each value in the page with escapeHtml() (D-48).
import { query } from '@otar/zeg';
import { escapeHtml, htmlPage } from '../../../lib/html.js';
import { pathUlid } from '../../../lib/request.js';
import GetUser from '../../../queries/GetUser.js';

// Returns an HTML page with the email address of a user: GET /users/:ulid (D-45).
export async function getUserController(request) {
  const userUlid = pathUlid(request.params.ulid);
  const user = /** @type {{ ulid: string, email: string }} */ (
    await query(new GetUser({ userUlid }))
  );
  return htmlPage('User', `<h1>User</h1>\n    <p>Email address: ${escapeHtml(user.email)}</p>`);
}
