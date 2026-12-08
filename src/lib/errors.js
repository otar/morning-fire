// The error classes of the domain (D-41). describeError() in src/http/router.js gives the status of
// an error of each class. Then the response is a problem response or an error page (D-42, D-43).

// A query or a command does not find its aggregate or its row. A controller also throws this error
// for a path ULID that is not valid. The response gets status 404.
export class NotFoundError extends Error {
  name = 'NotFoundError';
}

// An aggregate method or a command handler refuses the command, because a rule of the domain
// does not permit it. The response gets status 409.
export class DomainRuleError extends Error {
  name = 'DomainRuleError';
}
