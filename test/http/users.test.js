import { exports } from 'cloudflare:workers';
import { AggregateRoot, ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import UserRegistered from '../../src/events/UserRegistered.js';

// Only the tests use this aggregate class. Its aggregate type is OtherAggregateRoot, not
// UserAggregateRoot (D-36, D-86).
class OtherAggregateRoot extends AggregateRoot {
  applyEvents() {}
}

// Sends a request to the Worker, as an end user does (D-86).
function api(method, path, body) {
  return exports.default.fetch(`https://example.com/api${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe('the user routes', () => {
  it('registers a user and reads it', async () => {
    const created = await api('POST', '/users', { email: 'a@example.com' });
    expect(created.status).toBe(201);
    const { ulid: userUlid } = await created.json();

    const read = await api('GET', `/users/${userUlid}`);

    expect(read.status).toBe(200);
    expect(await read.json()).toEqual({ ulid: userUlid, email: 'a@example.com' });
  });

  it('accepts a repeated create request with the same ULID and the same email address', async () => {
    const userUlid = ulid();

    const first = await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });
    const second = await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });
    const other = await api('POST', '/users', { ulid: userUlid, email: 'b@example.com' });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(other.status).toBe(409);
    expect((await other.json()).code).toBe('DOMAIN_RULE');
  });

  it('returns status 409 DOMAIN_RULE for the ULID of an aggregate of another type', async () => {
    const otherUlid = ulid();
    await OtherAggregateRoot.start(otherUlid)
      .recordThat(new UserRegistered({ email: 'a@example.com' }))
      .save();

    const response = await api('POST', '/users', { ulid: otherUlid, email: 'a@example.com' });

    expect(response.status).toBe(409);
    expect((await response.json()).code).toBe('DOMAIN_RULE');
  });

  it('changes the email address of a user', async () => {
    const userUlid = ulid();
    await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });

    const changed = await api('PUT', `/users/${userUlid}/email`, { email: 'b@example.com' });
    const read = await api('GET', `/users/${userUlid}`);

    expect(changed.status).toBe(204);
    expect(await read.json()).toEqual({ ulid: userUlid, email: 'b@example.com' });
  });

  it('lists the users in pages', async () => {
    await api('POST', '/users', { email: 'list-1@example.com' });
    await api('POST', '/users', { email: 'list-2@example.com' });

    const first = await (await api('GET', '/users?limit=1')).json();
    const second = await (await api('GET', `/users?limit=1&after=${first.next}`)).json();

    expect(first.users).toHaveLength(1);
    expect(second.users).toHaveLength(1);
    expect(second.users[0].ulid > first.users[0].ulid).toBe(true);
  });

  it('returns status 400 with the zod issues for a body that is not valid', async () => {
    const response = await api('POST', '/users', { email: 'not an email' });

    expect(response.status).toBe(400);
    expect(response.headers.get('content-type')).toBe('application/problem+json');
    const problem = await response.json();
    expect(problem.code).toBe('VALIDATION');
    expect(problem.errors[0].path).toEqual(['email']);
  });

  it('returns status 400 for a body that is not JSON', async () => {
    const response = await exports.default.fetch('https://example.com/api/users', {
      method: 'POST',
      body: 'not JSON',
    });

    expect(response.status).toBe(400);
    expect((await response.json()).errors).toEqual([
      { path: [], code: 'custom', message: 'The body is not JSON.' },
    ]);
  });

  it('returns status 400 for a PUT body and a GET query string that are not valid', async () => {
    const put = await api('PUT', `/users/${ulid()}/email`, { email: 'not an email' });
    const list = await api('GET', '/users?limit=0');

    expect(put.status).toBe(400);
    expect(list.status).toBe(400);
  });

  it('returns status 404 for a path ULID that is not valid, and for an unknown user', async () => {
    expect((await api('GET', '/users/not-a-ulid')).status).toBe(404);
    expect((await api('GET', `/users/${ulid()}`)).status).toBe(404);
    expect((await api('PUT', `/users/${ulid()}/email`, { email: 'a@example.com' })).status).toBe(
      404,
    );
    expect((await api('PUT', '/users/not-a-ulid/email', { email: 'a@example.com' })).status).toBe(
      404,
    );
  });
});
