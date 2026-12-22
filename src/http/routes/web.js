// The web routes: the paths outside /api (D-40, D-47). router.js calls this function with the web
// router. named() gives each route its name and its path (D-141). A file in public/ comes before the
// Worker. Thus a web route cannot use the path of a file in public/, for example / (D-45, D-78).
import { getUserController } from '#/http/controllers/web/users.js';
import { named } from '#/lib/routes.js';

/** @param {import('itty-router').RouterType} router */
export function webRoutes(router) {
  router.get(named('users.show', '/users/:ulid'), getUserController);
}
