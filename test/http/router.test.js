import { ZegError } from '@otar/zeg';
import { exports } from 'cloudflare:workers';
import { ConcurrencyError, DurableEventsError } from 'durable-events';
import { describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { toErrorPage, toProblem } from '../../src/http/router.js';
import { DomainRuleError, NotFoundError } from '../../src/lib/errors.js';

describe('the router', () => {
  // Router has no default 404. The function in the option finally of the API router gives this
  // problem response (D-40).
  it('returns a 404 problem response for a path under /api that no route handles', async () => {
    for (const url of ['https://example.com/api', 'https://example.com/api/nothing']) {
      const response = await exports.default.fetch(url);
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toBe('application/problem+json');
    }
  });

  // The web router gets each path outside /api that matches no asset (D-40, D-78).
  it('returns a 404 error page for a path outside /api that no route handles', async () => {
    for (const url of ['https://example.com/nothing', 'https://example.com/apix']) {
      const response = await exports.default.fetch(url);
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
      expect(await response.text()).toContain('<h1>404 Not Found</h1>');
    }
  });
});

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

// The web router uses the same status for each error as the API router (D-42, D-43).
describe('toErrorPage', () => {
  it('returns an error page with the status and the detail of the error', async () => {
    const response = toErrorPage(new NotFoundError('The user <b> does not exist.'));

    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const page = await response.text();
    expect(page).toContain('<h1>404 Not Found</h1>');
    expect(page).toContain('The user &lt;b&gt; does not exist.');
  });

  it('returns status 500, writes a log line, and hides the text of the error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = toErrorPage(new Error('Secret text of the error.'));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('Secret');
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
