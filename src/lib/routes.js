// The names of the routes, and the URL helpers that use these names (D-121, D-141). The routes files,
// the controllers, and the views use the name of a route. Thus the path of a route is only in the
// table ROUTES.

// The path of each route. The name of an API route starts with "api.". Its path has no /api, because
// the API router has the base path /api (D-40, D-50).
const ROUTES = {
  'api.users.store': '/users',
  'api.users.email': '/users/:ulid/email',
  'api.users.show': '/users/:ulid',
  'api.users.index': '/users',
  'users.show': '/users/:ulid',
};

/** @typedef {keyof typeof ROUTES} RouteName */

// Returns the path of a route for the routes files, for example /users/:ulid (D-47). The type check
// finds a wrong name.
/**
 * @param {RouteName} name
 * @returns {string}
 */
export function routePath(name) {
  return ROUTES[name];
}

// Returns the URL of a route, without the origin. For example, route('users.show', { ulid }) gives
// /users/<ULID>. `params` contains the values of the path, and `query` contains the fields of the
// query string. A mistake in `params` or `query` throws an error with no error code. Thus the
// response gets status 500 (D-43).
/**
 * @param {RouteName} name
 * @param {Record<string, string>} [params]
 * @param {Record<string, string | number | boolean>} [query]
 * @returns {string}
 */
export function route(name, params = {}, query = {}) {
  const unknown = new Set(Object.keys(params));
  const path = routePath(name).replace(/:(\w+)/g, (match, key) => {
    if (!params[key]) {
      throw new Error(`The route ${name} needs the parameter ${key}.`);
    }
    unknown.delete(key);
    return encodeURIComponent(params[key]);
  });
  if (unknown.size > 0) {
    throw new Error(
      `The path of the route ${name} has no parameter ${[...unknown].join(', ')}. Give the fields of the query string in the third argument.`,
    );
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (!['string', 'number', 'boolean'].includes(typeof value)) {
      throw new Error(
        `The query field ${key} of the route ${name} needs a string, a number, or a boolean.`,
      );
    }
    search.set(key, String(value));
  }
  // If the table has no names, the type of `name` is never. Then the type check refuses
  // name.startsWith(). Thus this line uses a regular expression.
  const base = /^api\./.test(name) ? '/api' : '';
  return `${base}${path}${search.size > 0 ? `?${search}` : ''}`;
}

// Returns a response with status 303 See Other. The browser then gets the page of the route with the
// method GET (D-136). The first three arguments are the arguments of route(). `headers` contains
// more headers, for example Set-Cookie.
/**
 * @param {RouteName} name
 * @param {Record<string, string>} [params]
 * @param {Record<string, string | number | boolean>} [query]
 * @param {Record<string, string>} [headers]
 * @returns {Response}
 */
export function redirect(name, params = {}, query = {}, headers = {}) {
  return new Response(null, {
    status: 303,
    headers: { location: route(name, params, query), ...headers },
  });
}
