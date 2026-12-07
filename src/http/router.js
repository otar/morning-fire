// The configuration of the routers (D-40). This file contains no route. The API routes are in
// routes/api.js, and the web routes are in routes/web.js (D-47).
import { ConcurrencyError } from 'durable-events';
import { Router } from 'itty-router';
import { ZodError } from 'zod';
import { DomainRuleError, NotFoundError } from '../lib/errors.js';
import { escapeHtml, htmlPage } from '../lib/html.js';
import { errorFields } from '../lib/log.js';
import { apiRoutes } from './routes/api.js';
import { webRoutes } from './routes/web.js';

const TITLES = {
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  500: 'Internal Server Error',
};

// Returns the status, the code, and the detail of an error (D-43). The API router and the web
// router use this function. Thus an error gets the same status in JSON and in HTML. This function
// writes only an error with status 500 to the log. The other errors are expected results of a
// request, for example input that is not valid (D-72).
function describeError(error) {
  if (error instanceof ZodError) {
    return {
      status: 400,
      code: 'VALIDATION',
      detail: 'The request is not valid.',
      extra: { errors: error.issues.map(({ path, code, message }) => ({ path, code, message })) },
    };
  }
  if (error instanceof NotFoundError) {
    return { status: 404, code: 'NOT_FOUND', detail: error.message };
  }
  if (error instanceof DomainRuleError) {
    return { status: 409, code: 'DOMAIN_RULE', detail: error.message };
  }
  if (error instanceof ConcurrencyError) {
    return {
      status: 409,
      code: 'CONCURRENCY',
      detail: 'Another request changed the resource first.',
    };
  }
  switch (error?.code) {
    case 'INVALID_ULID':
    case 'AGGREGATE_TYPE_MISMATCH':
      return { status: 404, code: 'NOT_FOUND', detail: 'The resource does not exist.' };
    case 'AGGREGATE_FORGOTTEN':
      return { status: 410, code: 'GONE', detail: 'The data of the resource is erased.' };
    case 'PAYLOAD_TOO_LARGE':
      return { status: 413, code: 'PAYLOAD_TOO_LARGE', detail: 'The request is too large.' };
  }
  console.error({ message: 'request failed', error: errorFields(error) });
  return { status: 500, code: 'INTERNAL', detail: 'An internal error occurred.' };
}

// Returns a problem response (D-42). `extra` contains more members, for example `errors`.
export function problem(status, code, detail, extra = {}) {
  return Response.json(
    { type: 'about:blank', title: TITLES[status], status, detail, code, ...extra },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );
}

// Returns the 404 problem response for a request that no API route handles (D-40).
export function notFound() {
  return problem(404, 'NOT_FOUND', 'No route handles this request.');
}

// Changes an error into a problem response for the API router (D-42, D-43).
export function toProblem(error) {
  const { status, code, detail, extra } = describeError(error);
  return problem(status, code, detail, extra);
}

// Returns an error page: a small HTML page with the status (D-42).
function errorPage(status, detail) {
  const title = `${status} ${TITLES[status]}`;
  return htmlPage(title, `<h1>${escapeHtml(title)}</h1>\n    <p>${escapeHtml(detail)}</p>`, status);
}

// Returns the 404 error page for a request that no web route handles (D-40).
function notFoundPage() {
  return errorPage(404, 'No route handles this request.');
}

// Changes an error into an error page for the web router (D-42, D-43).
export function toErrorPage(error) {
  const { status, detail } = describeError(error);
  return errorPage(status, detail);
}

// The API router: the routes under /api. Each error gets a problem response (D-40).
const apiRouter = Router({
  base: '/api',
  catch: toProblem,
  // Router has no default 404. Without this function, the main router tries the web router.
  finally: [(response) => response ?? notFound()],
});
apiRoutes(apiRouter);

// The web router: each other path. Each error gets an error page (D-40). A file in public/ comes
// before the Worker. Thus the web router gets only the paths that match no file (D-78).
const webRouter = Router({
  catch: toErrorPage,
  // Router has no default 404. Without this function, the response gets status 500.
  finally: [(response) => response ?? notFoundPage()],
});
webRoutes(webRouter);

// The main router. It sends each request under /api to the API router, and each other request to
// the web router (D-40). The pattern /api/* also matches the path /api.
export const router = Router();
router.all('/api/*', apiRouter.fetch);
router.all('*', webRouter.fetch);
