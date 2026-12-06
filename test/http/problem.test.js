import { ZegError } from '@otar/zeg';
import { ConcurrencyError, DurableEventsError } from 'durable-events';
import { describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { toProblem } from '../../src/http/problem.js';
import { DomainRuleError, NotFoundError } from '../../src/lib/errors.js';

// Each test calls toProblem() with a fake error and makes sure that the result agrees with D-42,
// D-43, and D-72.
describe('toProblem', () => {
  async function problemOf(error) {
    const response = toProblem(error);
    expect(response.headers.get('content-type')).toBe('application/problem+json');
    const body = await response.json();
    expect(body).toMatchObject({ type: 'about:blank', status: response.status });
    expect(body.title).toEqual(expect.any(String));
    return { status: response.status, body };
  }

  it('returns status 400 VALIDATION with the zod issues', async () => {
    const error = new ZodError([
      { code: 'custom', path: ['email'], message: 'Not valid.', input: 'x' },
    ]);

    const { status, body } = await problemOf(error);

    expect(status).toBe(400);
    expect(body.code).toBe('VALIDATION');
    expect(body.errors).toEqual([{ path: ['email'], code: 'custom', message: 'Not valid.' }]);
  });

  it('returns status 404 NOT_FOUND for a NotFoundError', async () => {
    const { status, body } = await problemOf(new NotFoundError('The user does not exist.'));

    expect(status).toBe(404);
    expect(body.code).toBe('NOT_FOUND');
    expect(body.detail).toBe('The user does not exist.');
  });

  it('returns status 409 DOMAIN_RULE for a DomainRuleError', async () => {
    const { status, body } = await problemOf(new DomainRuleError('The user exists already.'));

    expect(status).toBe(409);
    expect(body.code).toBe('DOMAIN_RULE');
  });

  it('returns status 409 CONCURRENCY for a ConcurrencyError', async () => {
    const error = new ConcurrencyError({
      aggregateType: 'UserAggregateRoot',
      aggregateUlid: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      expectedVersion: 0,
      actualVersion: 1,
    });

    const { status, body } = await problemOf(error);

    expect(status).toBe(409);
    expect(body.code).toBe('CONCURRENCY');
  });

  it.each(
    /** @type {const} */ ([
      ['INVALID_ULID', 404, 'NOT_FOUND'],
      ['AGGREGATE_TYPE_MISMATCH', 404, 'NOT_FOUND'],
      ['AGGREGATE_FORGOTTEN', 410, 'GONE'],
      ['PAYLOAD_TOO_LARGE', 413, 'PAYLOAD_TOO_LARGE'],
    ]),
  )('returns the status for the error code %s', async (errorCode, expectedStatus, expectedCode) => {
    const { status, body } = await problemOf(new DurableEventsError(errorCode, 'A fake error.'));

    expect(status).toBe(expectedStatus);
    expect(body.code).toBe(expectedCode);
  });

  it('returns status 500 INTERNAL, writes a log line, and hides the text of the error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Secret text of the error.', { cause: new Error('The cause.') });

    const { status, body } = await problemOf(error);

    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL');
    expect(body.detail).not.toContain('Secret');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toMatchObject({
      message: 'request failed',
      error: {
        name: 'Error',
        message: 'Secret text of the error.',
        cause: { message: 'The cause.' },
      },
    });
    spy.mockRestore();
  });

  it('returns status 500 INTERNAL for a ZegError', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { status, body } = await problemOf(new ZegError('HANDLER_NOT_FOUND', 'A fake error.'));

    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL');
    spy.mockRestore();
  });
});
