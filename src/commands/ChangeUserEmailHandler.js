// Loads a user. Then it calls changeEmail() and save() in one chain. The user records
// UserEmailChanged (D-22, D-138).
import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

export default class ChangeUserEmailHandler {
  /** @param {import('./ChangeUserEmail.js').default} message */
  async handle({ userUlid, email }) {
    const user = await UserAggregateRoot.load(userUlid);
    await user.changeEmail(email).save();
  }
}
