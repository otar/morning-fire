// Reads one user from the read model (D-23).
import { env } from 'cloudflare:workers';
import { NotFoundError } from '../lib/errors.js';

export default class GetUserHandler {
  /** @param {import('./GetUser.js').default} message */
  async handle({ userUlid }) {
    const user = await env.USERS_READ_MODEL.getByName('global').getUser(userUlid);
    if (user === null) {
      throw new NotFoundError('The user does not exist.');
    }
    return user;
  }
}
