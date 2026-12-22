import { describe, expect, it } from 'vitest';
import { html } from '#/lib/html.js';
import { appLayout } from '#/views/layouts/app.js';

// The layout of each page and of each error page (D-140). The route tests and the tests of
// toErrorPage() examine the pages and the partials.
describe('the layout', () => {
  it('makes the full document with the escaped title and the content', () => {
    const page = String(appLayout({ title: 'A <title>' }, html`<p>Content</p>`));

    expect(page).toMatch(/^<!doctype html>/);
    expect(page).toContain('<title>A &lt;title&gt;</title>');
    expect(page).toContain('<main><p>Content</p></main>');
  });
});
