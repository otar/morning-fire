// Reads one page of users from the read model (D-23).
import { env } from 'cloudflare:workers';
import { readModel } from '#/lib/durableObjects.js';

export default class ListUsersHandler {
  /** @param {import('./ListUsers.js').default} message */
  handle({ limit, after }) {
    return readModel(env.USERS_READ_MODEL).listUsers({ limit, after });
  }
}
