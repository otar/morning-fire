import { describe, expect, it } from 'vitest';
import { escapeHtml, htmlPage } from '../../src/lib/html.js';

describe('the HTML helpers', () => {
  it('changes the characters that can add HTML into entities', () => {
    expect(escapeHtml(`<a href="x">Tom & Ann's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Ann&#39;s&lt;/a&gt;',
    );
  });

  it('returns an HTML response with the status and an escaped title', async () => {
    const response = htmlPage('A <title>', '<p>Body</p>', 404);

    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const page = await response.text();
    expect(page).toContain('<title>A &lt;title&gt;</title>');
    expect(page).toContain('<p>Body</p>');
  });
});
