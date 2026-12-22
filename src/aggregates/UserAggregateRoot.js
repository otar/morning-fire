// The example aggregate: one user. Each method that a command handler calls returns the aggregate.
// Thus the handler calls the method and save() in one chain (D-52, D-138).
import { AggregateRoot } from 'durable-events';
import UserEmailChanged from '#/events/UserEmailChanged.js';
import UserRegistered from '#/events/UserRegistered.js';

export default class UserAggregateRoot extends AggregateRoot {
  email = null;

  /** @returns {this} */
  register(email) {
    // The create flow uses start(). Thus the create flow does not get this error. A call of
    // register() on a registered user gets this error (D-52).
    if (this.email !== null) {
      throw Object.assign(new Error('The user exists already.'), { code: 'DOMAIN_RULE' });
    }
    return this.recordThat(new UserRegistered({ email }));
  }

  /** @returns {this} */
  changeEmail(email) {
    // The getter `version` of AggregateRoot is 0 if the event store has no events for this ULID.
    if (this.version === 0) {
      throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });
    }
    // The same email address: the method records nothing, and it returns the aggregate. Then
    // save() stores no event, and the consumers do not run (D-52, D-138).
    if (email === this.email) {
      return this;
    }
    return this.recordThat(new UserEmailChanged({ email }));
  }

  // This method is the only place that changes the state. It runs when the aggregate records an
  // event, and for each stored event when durable-events loads the aggregate. A switch on
  // `instanceof` gives each case the type of its event class.
  /** @param {import('durable-events').Recorded} event */
  applyEvents(event) {
    switch (true) {
      case event instanceof UserRegistered:
      case event instanceof UserEmailChanged:
        this.email = event.email;
        break;
    }
  }
}
