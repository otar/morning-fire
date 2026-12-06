// The route helpers (D-48).
import { command } from '@otar/zeg';
import { ConsumerError, isUlid } from 'durable-events';
import { ZodError } from 'zod';
import { NotFoundError } from './errors.js';

// Validates the body with a zod schema and returns the result. If the body is not JSON, this
// function throws a ZodError with one issue (D-37). The response then gets status 400, the same as
// for a body with wrong fields (D-43).
export async function readBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new ZodError([
      { code: 'custom', path: [], message: 'The body is not JSON.', input: null },
    ]);
  }
  return schema.parse(body);
}

// Returns a ULID from a path parameter. If the ULID is not valid, this function throws a
// NotFoundError, and the response gets status 404 (D-35).
export function pathUlid(value) {
  if (!isUlid(value)) {
    throw new NotFoundError('The resource does not exist.');
  }
  return value;
}

// Dispatches a command and returns true. After a ConsumerError, it returns false: the event store
// contains the events, but a consumer failed. It throws each other error again. The cron trigger
// delivers the events again (D-44).
export async function runCommand(message) {
  try {
    await command(message);
    return true;
  } catch (error) {
    if (!(error instanceof ConsumerError)) {
      throw error;
    }
    console.error({ message: 'consumer failed', error: error.toJSON() });
    return false;
  }
}
