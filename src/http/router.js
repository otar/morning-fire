// The router of the API (D-40). This file contains the list of all routes of the API (D-47).
import { Router } from 'itty-router';
import { notFound, toProblem } from './problem.js';
import { changeUserEmail, getUser, listUsers, registerUser } from './users.js';

export const router = Router({
  base: '/api',
  // Changes each error into a problem response (D-43).
  catch: toProblem,
  // Router has no default 404. Without this function, the response to a request that no route
  // handles gets status 500.
  finally: [(response) => response ?? notFound()],
});

router.post('/users', registerUser);
router.put('/users/:ulid/email', changeUserEmail);
router.get('/users/:ulid', getUser);
router.get('/users', listUsers);
