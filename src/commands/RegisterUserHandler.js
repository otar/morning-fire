// Starts a user. Then it calls register() and save() in one chain. The user records
// UserRegistered (D-22, D-138). The controller makes a new ULID for each request (D-34, D-36). The
// handler returns nothing (D-29).
import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

export default class RegisterUserHandler {
  /** @param {import('./RegisterUser.js').default} message */
  async handle({ userUlid, email }) {
    await UserAggregateRoot.start(userUlid).register(email).save();
  }
}
