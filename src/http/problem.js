// Problem responses in the form of RFC 9457, application/problem+json (D-42).
import { ConcurrencyError } from 'durable-events';
import { ZodError } from 'zod';
import { DomainRuleError, NotFoundError } from '../lib/errors.js';
import { errorFields } from '../lib/log.js';

const TITLES = {
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  500: 'Internal Server Error',
};

// Returns a problem response. `extra` contains more members, for example `errors`.
export function problem(status, code, detail, extra = {}) {
  return Response.json(
    { type: 'about:blank', title: TITLES[status], status, detail, code, ...extra },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );
}

// Returns the 404 problem response for a request that no route handles (D-40).
export function notFound() {
  return problem(404, 'NOT_FOUND', 'No route handles this request.');
}

// Changes an error into a problem response (D-43). This function writes only an error with status
// 500 to the log. The other errors are expected results of a request, for example input that is
// not valid (D-72).
export function toProblem(error) {
  if (error instanceof ZodError) {
    return problem(400, 'VALIDATION', 'The request is not valid.', {
      errors: error.issues.map(({ path, code, message }) => ({ path, code, message })),
    });
  }
  if (error instanceof NotFoundError) {
    return problem(404, 'NOT_FOUND', error.message);
  }
  if (error instanceof DomainRuleError) {
    return problem(409, 'DOMAIN_RULE', error.message);
  }
  if (error instanceof ConcurrencyError) {
    return problem(409, 'CONCURRENCY', 'Another request changed the resource first.');
  }
  switch (error?.code) {
    case 'INVALID_ULID':
    case 'AGGREGATE_TYPE_MISMATCH':
      return problem(404, 'NOT_FOUND', 'The resource does not exist.');
    case 'AGGREGATE_FORGOTTEN':
      return problem(410, 'GONE', 'The data of the resource is erased.');
    case 'PAYLOAD_TOO_LARGE':
      return problem(413, 'PAYLOAD_TOO_LARGE', 'The request is too large.');
  }
  console.error({ message: 'request failed', error: errorFields(error) });
  return problem(500, 'INTERNAL', 'An internal error occurred.');
}
