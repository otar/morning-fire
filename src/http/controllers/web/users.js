// The web controllers of the users (D-45, D-47). A web controller gives the data of the page to a
// page view of src/views/pages/, and returns the page with htmlPage() (D-48, D-140).
import { query } from '@otar/zeg';
import { htmlPage } from '#/lib/html.js';
import GetUser from '#/queries/GetUser.js';
import { userPage } from '#/views/pages/user.js';

// Returns the page with the email address of a user: GET /users/:ulid (D-45).
export async function getUserController(request) {
  const { email } = /** @type {{ ulid: string, email: string }} */ (
    await query(new GetUser({ userUlid: request.params.ulid }))
  );
  return htmlPage(userPage({ email }));
}
