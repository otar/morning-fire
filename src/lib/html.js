// The HTML helpers of the web controllers and of the error pages (D-48, D-121).

const ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// Changes the characters & < > " and ' into HTML entities. Use this function for each value in a
// page. Then a value cannot add HTML to the page (D-48).
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);
}

// Returns an HTML response with a small page. `body` is HTML: escape each value in it with
// escapeHtml(). This function escapes the title.
export function htmlPage(title, body, status = 200) {
  const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body>
    ${body}
  </body>
</html>
`;
  return new Response(page, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}
