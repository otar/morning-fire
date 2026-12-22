// The API routes (D-40, D-47). router.js calls this function with the API router, which has the
// base path /api. routePath() gives the path of each route from its name (D-141). If two routes can
// match the same path, register the route with the fixed path first (D-47).
import {
  changeUserEmailController,
  getUserController,
  listUsersController,
  registerUserController,
} from '#/http/controllers/api/users.js';
import { routePath } from '#/lib/routes.js';

/** @param {import('itty-router').RouterType} router */
export function apiRoutes(router) {
  router.post(routePath('api.users.store'), registerUserController);
  router.put(routePath('api.users.email'), changeUserEmailController);
  router.get(routePath('api.users.show'), getUserController);
  router.get(routePath('api.users.index'), listUsersController);
}
