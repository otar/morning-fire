// The API controllers of the users (D-45, D-47). A controller validates the body and the query
// string with an inline zod schema, and the path ULID with pathUlid() (D-30, D-35). Then it makes a
// message and dispatches the message (D-21). The route helpers are in src/lib/request.js (D-48).
import { query } from '@otar/zeg';
import { ulid } from 'durable-events';
import { z } from 'zod';
import ChangeUserEmail from '../../../commands/ChangeUserEmail.js';
import RegisterUser from '../../../commands/RegisterUser.js';
import { pathUlid, readBody, runCommand } from '../../../lib/request.js';
import { emailSchema, ulidSchema } from '../../../lib/schemas.js';
import GetUser from '../../../queries/GetUser.js';
import ListUsers from '../../../queries/ListUsers.js';

// Registers a user: POST /api/users (D-45). The controller makes the ULID of the new user (D-34).
export async function registerUserController(request) {
  const body = await readBody(request, z.object({ email: emailSchema }));
  const userUlid = ulid();
  const delivered = await runCommand(new RegisterUser({ userUlid, email: body.email }));
  return Response.json({ ulid: userUlid }, { status: delivered ? 201 : 202 });
}

// Changes the email address of a user: PUT /api/users/:ulid/email (D-45).
export async function changeUserEmailController(request) {
  const userUlid = pathUlid(request.params.ulid);
  const body = await readBody(request, z.object({ email: emailSchema }));
  const delivered = await runCommand(new ChangeUserEmail({ userUlid, email: body.email }));
  return new Response(null, { status: delivered ? 204 : 202 });
}

// Returns one user: GET /api/users/:ulid (D-45).
export async function getUserController(request) {
  const userUlid = pathUlid(request.params.ulid);
  return Response.json(await query(new GetUser({ userUlid })));
}

// Returns one page of users: GET /api/users?limit=20&after=<ULID> (D-45, D-46).
export async function listUsersController(request) {
  const { limit, after } = z
    .object({
      limit: z.coerce.number().int().min(1).max(100).default(20),
      after: ulidSchema.optional(),
    })
    .parse(request.query);
  return Response.json(await query(new ListUsers({ limit, after })));
}
