import { exports } from 'cloudflare:workers';
import { ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';

// Sends a request to the Worker, as a browser does (D-86).
function web(path) {
  return exports.default.fetch(`https://example.com${path}`);
}

describe('the user web routes', () => {
  it('returns an HTML page with the email address of a user', async () => {
    const created = await exports.default.fetch('https://example.com/api/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'a@example.com' }),
    });
    const { ulid: userUlid } = await created.json();

    const response = await web(`/users/${userUlid}`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(await response.text()).toContain('Email address: a@example.com');
  });

  // An error of a web route gets an error page, not a problem response (D-42).
  it('returns a 404 error page for an unknown user, and for a path ULID that is not valid', async () => {
    for (const path of [`/users/${ulid()}`, '/users/not-a-ulid']) {
      const response = await web(path);
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
      expect(await response.text()).toContain('<h1>404 Not Found</h1>');
    }
  });
});
