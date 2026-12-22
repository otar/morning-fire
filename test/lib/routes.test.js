import { ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import { redirect, route, routePath } from '#/lib/routes.js';

describe('the URL helpers', () => {
  it('gives the path of a route for the routes files', () => {
    expect(routePath('users.show')).toBe('/users/:ulid');
  });

  it('gives the URL of a route', () => {
    const userUlid = ulid();

    expect(route('users.show', { ulid: userUlid })).toBe(`/users/${userUlid}`);
  });

  it('adds /api to the URL of an API route', () => {
    const userUlid = ulid();

    expect(route('api.users.show', { ulid: userUlid })).toBe(`/api/users/${userUlid}`);
    expect(route('api.users.index')).toBe('/api/users');
  });

  it('puts the third argument into the query string', () => {
    const userUlid = ulid();

    expect(route('users.show', { ulid: userUlid }, { tab: 'email', page: 2, all: false })).toBe(
      `/users/${userUlid}?tab=email&page=2&all=false`,
    );
  });

  it('encodes each value of the path and of the query string', () => {
    expect(route('users.show', { ulid: 'a/b?c' }, { tab: 'x&y=z' })).toBe(
      '/users/a%2Fb%3Fc?tab=x%26y%3Dz',
    );
  });

  it('throws an error for a missing or empty parameter of the path', () => {
    const message = 'The route users.show needs the parameter ulid.';

    expect(() => route('users.show')).toThrow(message);
    expect(() => route('users.show', { ulid: undefined })).toThrow(message);
    expect(() => route('users.show', { ulid: '' })).toThrow(message);
  });

  it('throws an error for a field that is not in the path', () => {
    expect(() => route('users.show', { ulid: ulid(), tab: 'email' })).toThrow(
      'The path of the route users.show has no parameter tab.',
    );
  });

  // The type check refuses the array and the object. Thus the test casts each value (D-80).
  it('throws an error for a query value that is not a string, a number, or a boolean', () => {
    for (const value of [null, undefined, ['a', 'b'], {}]) {
      const tab = /** @type {any} */ (value);

      expect(() => route('users.show', { ulid: ulid() }, { tab })).toThrow(
        'The query field tab of the route users.show needs a string, a number, or a boolean.',
      );
    }
  });

  it('returns a redirect to a route with status 303 and more headers', () => {
    const userUlid = ulid();

    const response = redirect(
      'users.show',
      { ulid: userUlid },
      { tab: 'email' },
      { 'set-cookie': 'session=x' },
    );

    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(`/users/${userUlid}?tab=email`);
    expect(response.headers.get('set-cookie')).toBe('session=x');
  });
});
