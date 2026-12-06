// Starts a user, calls register(), and calls save(). The user records UserRegistered (D-22). A
// repeated request with the same ULID and the same email address succeeds again (D-36). The
// handler returns nothing (D-29).
import { ConcurrencyError } from 'durable-events';
import UserAggregateRoot from '../aggregates/UserAggregateRoot.js';
import { DomainRuleError } from '../lib/errors.js';

export default class RegisterUserHandler {
  /** @param {import('./RegisterUser.js').default} message */
  async handle({ userUlid, email }) {
    try {
      await UserAggregateRoot.start(userUlid).register(email).save();
    } catch (error) {
      if (!(error instanceof ConcurrencyError)) {
        throw error;
      }
      // The ULID has events already. If these events are of a user with the same email address, the
      // handler returns. In all other cases, the handler throws a DomainRuleError (D-36).
      const user = await UserAggregateRoot.load(userUlid).catch((cause) => {
        if (cause.code === 'AGGREGATE_TYPE_MISMATCH') {
          return null;
        }
        throw cause;
      });
      if (user?.email !== email) {
        throw new DomainRuleError('Another resource has this ULID.');
      }
    }
  }
}
