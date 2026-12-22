// The API routes (D-40, D-47). router.js calls this function with the API router, which has the
// base path /api. named() gives each route its name and its path (D-141). If two routes can match
// the same path, register the route with the fixed path first (D-47).
import {
  changeUserEmailController,
  getUserController,
  listUsersController,
  registerUserController,
} from '#/http/controllers/api/users.js';
import { named } from '#/lib/routes.js';

/** @param {import('itty-router').RouterType} router */
export function apiRoutes(router) {
  router.post(named('api.users.store', '/users'), registerUserController);
  router.put(named('api.users.email', '/users/:ulid/email'), changeUserEmailController);
  router.get(named('api.users.show', '/users/:ulid'), getUserController);
  router.get(named('api.users.index', '/users'), listUsersController);
}
