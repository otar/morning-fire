import { exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';

describe('the router', () => {
  // Router has no default 404. The function in the option finally gives this problem response,
  // also for a path outside /api that matches no asset (D-40, D-78).
  it('returns a 404 problem response for a path that no route handles', async () => {
    for (const url of ['https://example.com/api/nothing', 'https://example.com/nothing']) {
      const response = await exports.default.fetch(url);
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toBe('application/problem+json');
    }
  });
});
