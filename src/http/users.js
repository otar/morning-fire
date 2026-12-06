// The routes of the example (D-45). A route validates the body and the query string with zod, and
// the path ULID with pathUlid() (D-30, D-35). Then it makes a message and dispatches the message
// (D-21). The route helpers are in src/lib/request.js (D-48).
import { query } from '@otar/zeg';
import { ulid } from 'durable-events';
import { z } from 'zod';
import ChangeUserEmail from '../commands/ChangeUserEmail.js';
import RegisterUser from '../commands/RegisterUser.js';
import { emailSchema, ulidSchema } from '../lib/schemas.js';
import GetUser from '../queries/GetUser.js';
import ListUsers from '../queries/ListUsers.js';
import { pathUlid, readBody, runCommand } from '../lib/request.js';

const registerUserBody = z.object({ email: emailSchema, ulid: ulidSchema.optional() });

// Registers a user: POST /api/users (D-45). The request body can contain the ULID of the new user
// (D-34).
export async function registerUser(request) {
  const body = await readBody(request, registerUserBody);
  const userUlid = body.ulid ?? ulid();
  const delivered = await runCommand(new RegisterUser({ userUlid, email: body.email }));
  return Response.json({ ulid: userUlid }, { status: delivered ? 201 : 202 });
}

const changeUserEmailBody = z.object({ email: emailSchema });

// Changes the email address of a user: PUT /api/users/:ulid/email (D-45).
export async function changeUserEmail(request) {
  const userUlid = pathUlid(request.params.ulid);
  const body = await readBody(request, changeUserEmailBody);
  const delivered = await runCommand(new ChangeUserEmail({ userUlid, email: body.email }));
  return new Response(null, { status: delivered ? 204 : 202 });
}

// Returns one user: GET /api/users/:ulid (D-45).
export async function getUser(request) {
  const userUlid = pathUlid(request.params.ulid);
  return Response.json(await query(new GetUser({ userUlid })));
}

const listUsersQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  after: ulidSchema.optional(),
});

// Returns one page of users: GET /api/users?limit=20&after=<ULID> (D-45, D-46).
export async function listUsers(request) {
  const { limit, after } = listUsersQuery.parse(request.query);
  return Response.json(await query(new ListUsers({ limit, after })));
}
