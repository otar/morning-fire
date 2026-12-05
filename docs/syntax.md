# morning-fire: syntax (phase 2)

This document shows each file of the kit and the syntax of each file. The IDs in brackets, for example [D-22], refer to `docs/decisions.md`. The code comments use parentheses, for example (D-22). "fact N" refers to the section "Facts" of `docs/decisions.md`.

This document is a work file for the approval of the owner [D-130]. Phase 3 copies each code block that comes after a file name and a colon (for example `src/index.js`:) into that file. Phase 3 also writes `README.md` and `AGENTS.md` from the outlines in section 13. Then phase 3 deletes this document [D-130].

A prototype (a throwaway project with the files of sections 2 to 12) passed the check script on 2026-12-05. Section 14 gives the result. Section 15 lists the choices of this phase. When the owner approves phase 2, the owner also approves these choices and revision 3 of `docs/decisions.md`.

## 1. Files

```
.github/workflows/check.yml       the CI workflow [D-90]
.gitignore
.nvmrc                            24 [D-14]
.prettierignore                   [D-81]
.prettierrc.json                  the Prettier configuration of Zeg [D-83, D-119]
AGENTS.md                         for coding agents [D-111]
CLAUDE.md                         one line: @AGENTS.md [D-115]
LICENSE                           MIT [D-07]
README.md                         for people [D-110]
docs/decisions.md                 the decisions [D-116]
eslint.config.js                  [D-83, D-84]
jsconfig.json                     the configuration of the type check [D-80]
package.json
package-lock.json
vite.config.js                    [D-76]
vitest.config.js                  [D-85, D-88]
worker-configuration.d.ts         from `wrangler types` [D-81]
wrangler.jsonc                    [D-61, D-75, D-77, D-78, D-79]
public/
  index.html                      the page that describes the API [D-78]
src/
  index.js                        the Worker entry [D-120]
  http/                           the router, the routes, and the problem responses [D-121]
    router.js                     the list of routes [D-40, D-47]
    problem.js                    the problem responses [D-42, D-43]
    users.js                      the routes of the example [D-45, D-47]
  commands/                       Zeg pairs only [D-121]
    RegisterUser.js               RegisterUserHandler.js
    ChangeUserEmail.js            ChangeUserEmailHandler.js
    SendWelcomeEmail.js           SendWelcomeEmailHandler.js
  queries/                        Zeg pairs only [D-121]
    GetUser.js                    GetUserHandler.js
    ListUsers.js                  ListUsersHandler.js
  aggregates/
    UserAggregateRoot.js
  events/
    UserRegistered.js
    UserEmailChanged.js
  consumers/                      [D-50, D-124]
    10-UsersProjection.js
    50-WelcomeEmailReactor.js
  read-models/
    UsersReadModel.js
    UsersReadModel.migrations.js  [D-64]
  middleware/
    logDispatch.js
    background.js
    traceDispatch.js
  lib/                            the helpers and the shared zod schemas [D-121]
    errors.js                     [D-41]
    log.js                        [D-77]
    request.js                    the route helpers [D-48]
    schemas.js                    the shared zod schemas [D-121]
test/
  setup.js                        [D-88]
  index.test.js
  http/users.test.js
  http/problem.test.js            [D-86]
  aggregates/UserAggregateRoot.test.js
  consumers/10-UsersProjection.test.js
  consumers/50-WelcomeEmailReactor.test.js
  read-models/UsersReadModel.test.js
```

## 2. Configuration files

### 2.1 package.json

- `dependencies` contains the packages of the Worker bundle [D-15]. The three libraries are git dependencies with a full commit SHA [D-10].
- All other versions are exact [D-12]. Phase 2 selected the versions of the tools in the second table of D-13. These were the newest versions on 2026-12-05: ESLint 10.16.0, `@eslint/js` 10.0.1, `globals` 17.15.0, Prettier 3.10.2, TypeScript 7.0.2, and `@vitest/coverage-istanbul` 5.1.2. Phase 3 does not select new versions [D-13].
- `engines.node` is `^22.13.0 || ^24.0.0 || >=26.0.0`. This range contains only the Node.js versions that Vitest 5.1.2 accepts and that ESLint 10.16.0, `@eslint/js` 10.0.1, espree, and eslint-scope accept (fact 16) [D-14].

`package.json`:

```json
{
  "name": "morning-fire",
  "version": "0.0.0",
  "private": true,
  "description": "A starter kit for Cloudflare Workers in JavaScript, with Zeg, zod, durable-events, and durable-migrations.",
  "license": "MIT",
  "type": "module",
  "engines": {
    "node": "^22.13.0 || ^24.0.0 || >=26.0.0"
  },
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "vite build && wrangler deploy",
    "test": "vitest run",
    "coverage": "vitest run --coverage",
    "lint": "eslint --max-warnings 0 .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit -p jsconfig.json",
    "types": "wrangler types",
    "types:check": "wrangler types --check",
    "check": "npm run lint && npm run format:check && npm run types:check && npm run typecheck && npm run test && npm run build"
  },
  "dependencies": {
    "@otar/zeg": "github:otar/zeg#f9a61454e9d61e33f7edf32a3961ef0e92c178af",
    "durable-events": "github:otar/durable-events#62cafa893557997d0c26458bb09c5047ac109536",
    "durable-migrations": "github:otar/durable-migrations#46b6820d127bb3f5f4c358eb9e130e0861d29b81",
    "itty-router": "5.0.24",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@cloudflare/vite-plugin": "1.72.1",
    "@cloudflare/vitest-plugin": "1.10.3",
    "@eslint/js": "10.0.1",
    "@vitest/coverage-istanbul": "5.1.2",
    "eslint": "10.16.0",
    "globals": "17.15.0",
    "prettier": "3.10.2",
    "typescript": "7.0.2",
    "vite": "8.4.1",
    "vitest": "5.1.2",
    "wrangler": "4.171.0"
  }
}
```

The scripts:

| Name | Script | Job |
| --- | --- | --- |
| `dev` | `vite dev` | Starts the dev server on `http://localhost:5173`. |
| `build` | `vite build` | Writes the Worker and the static assets to `dist/`. |
| `preview` | `vite preview` | Runs the build output in workerd. |
| `deploy` | `vite build && wrangler deploy` | Builds the Worker and deploys it. This is the manual deploy [D-91]. |
| `test` | `vitest run` | Runs all tests in workerd [D-85]. |
| `coverage` | `vitest run --coverage` | Writes the coverage report to `coverage/` [D-87]. |
| `lint` | `eslint --max-warnings 0 .` | Runs ESLint. One warning makes the script fail [D-84]. |
| `format` | `prettier --write .` | Changes the layout of all files with Prettier. |
| `format:check` | `prettier --check .` | Does the format check [D-82, D-119]. |
| `typecheck` | `tsc --noEmit -p jsconfig.json` | Does the type check [D-80]. |
| `types` | `wrangler types` | Writes `worker-configuration.d.ts` again [D-81]. |
| `types:check` | `wrangler types --check` | Makes sure that `worker-configuration.d.ts` matches `wrangler.jsonc` [D-81]. |
| `check` | `npm run` for `lint`, `format:check`, `types:check`, `typecheck`, `test`, and `build`, in this order | Runs all checks. This is the check script. The work is done only when this script passes [D-82]. |

### 2.2 Small files

`.nvmrc` contains one line: `24` [D-14].

`.gitignore` is in the kit already.

`.gitignore`:

```text
node_modules/
dist/
coverage/
.wrangler/
.dev.vars*
```

`.prettierrc.json` is a copy of the `.prettierrc.json` file of Zeg [D-83]. Prettier also formats the Markdown files, with `proseWrap` set to `never` [D-119].

`.prettierrc.json`:

```json
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "arrowParens": "always",
  "bracketSpacing": true,
  "endOfLine": "lf",
  "overrides": [
    {
      "files": "*.md",
      "options": {
        "proseWrap": "never"
      }
    }
  ]
}
```

Prettier does not format the two files in `.prettierignore`, because tools write these files [D-81].

`.prettierignore`:

```text
# `wrangler types` writes this file (D-81). The layout of this file is not the Prettier layout.
worker-configuration.d.ts
# npm writes this file.
package-lock.json
```

### 2.3 wrangler.jsonc

`wrangler.jsonc`:

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  // The name of the Worker. README.md gives the steps to rename a project (D-06).
  "name": "morning-fire",
  "main": "src/index.js",
  // The newest date that durable-events tested. For this date, nodejs_compat is on by default (D-75).
  "compatibility_date": "2026-11-01",
  // Workers Logs is on. Traces stay off. README.md shows how to enable traces (D-77).
  "observability": {
    "enabled": true,
  },
  // The Worker runs first only for /api/*. For other paths, the Worker runs only if no file in public/ matches (D-78).
  // The Vite plugin sets assets.directory.
  "assets": {
    "run_worker_first": ["/api/*"],
  },
  // The cron trigger delivers the stopped deliveries again (D-79).
  "triggers": {
    "crons": ["*/5 * * * *"],
  },
  "durable_objects": {
    "bindings": [
      { "name": "EVENT_STORE", "class_name": "EventStore" },
      { "name": "USERS_READ_MODEL", "class_name": "UsersReadModel" },
    ],
  },
  // Each Durable Object class of the Worker (D-61). Add a new class here, in "bindings", and as an export of src/index.js.
  "exports": {
    "EventStore": { "type": "durable-object", "storage": "sqlite" },
    "UsersReadModel": { "type": "durable-object", "storage": "sqlite" },
  },
}
```

- `exports` declares the Durable Object classes [D-61]. If the test deploy fails or is not possible, phase 3 replaces the block `exports` with the block `migrations` below. After a Worker uses `exports`, it cannot use `migrations` again (fact 11).

  ```jsonc
  "migrations": [{ "tag": "v1", "new_sqlite_classes": ["EventStore", "UsersReadModel"] }]
  ```

  With the block `migrations`, phase 3 also changes these items [D-61]:

  - the comment above the block in `wrangler.jsonc`
  - the bullet of section 3 about the entries in `exports`
  - the recipe "add a read-model class" of `AGENTS.md` (section 13.2)
  - `worker-configuration.d.ts`, which `npx wrangler types` writes again [D-81].

  With `migrations`, a new class gets a new entry with a new tag, for example `"v2"`. The earlier entries do not change (durable-migrations `README.md`, section Quick start, step 5).

- `wrangler.jsonc` has no `assets.directory` and no `assets.binding` [D-78]. The build writes `assets.directory` into `dist/morning_fire/wrangler.json` (fact 14).
- The binding `EVENT_STORE` is the default binding name of durable-events. Thus `setupDurableEvents()` needs no option `binding`.

### 2.4 vite.config.js

`vite.config.js`:

```js
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    // durable-events stores class names. A minified build, or a build without keepNames, can change them (D-76).
    minify: false,
    rolldownOptions: {
      output: { keepNames: true },
    },
  },
});
```

### 2.5 vitest.config.js

`vitest.config.js`:

```js
import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

// One Vitest project. The tests run in workerd with the bindings of wrangler.jsonc (D-85).
export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' } })],
  test: {
    include: ['test/**/*.test.js'],
    setupFiles: ['./test/setup.js'],
    // The Workers Vitest plugin does not support V8 coverage (D-87).
    coverage: {
      provider: 'istanbul',
      include: ['src/**/*.js'],
    },
  },
});
```

- Vitest runs only the files `test/**/*.test.js`. The setup file is `test/setup.js` (section 12) [D-88].

### 2.6 jsconfig.json and worker-configuration.d.ts

`jsconfig.json`:

```json
{
  "compilerOptions": {
    "checkJs": true,
    "strict": false,
    "noEmit": true,
    "target": "es2024",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["es2024"],
    "types": ["vite/client", "@cloudflare/vitest-plugin/types"]
  },
  "include": ["src", "test", "worker-configuration.d.ts", "*.config.js"]
}
```

- `types` gives the types of `import.meta.glob` (`vite/client`) and of `cloudflare:test` [D-80].
- `include` also contains `*.config.js`. Thus the type check also covers `eslint.config.js`, `vite.config.js`, and `vitest.config.js`.
- `compilerOptions` also contains `noEmit`, `target`, `module`, `moduleResolution`, and `lib`. D-80 does not name these options (section 15). Zeg needs the `moduleResolution` value `bundler`, `node16`, or `nodenext` (Zeg `README.md`).
- `worker-configuration.d.ts` comes from `npx wrangler types`. It declares `Env` with the two bindings, and the types of the Workers runtime. A handler that imports `env` from `'cloudflare:workers'` gets these types. The type of an RPC method of `UsersReadModel` comes from its JSDoc (section 8) [D-66].

### 2.7 eslint.config.js

The ESLint rules are the rules of the ESLint configuration of Zeg, without the configurations `zeg/library` and `zeg/markdown` [D-83]. `zeg/library` forbids `console` in `src/`, but the kit writes its log lines with `console` [D-77]. `zeg/markdown` needs the package `@eslint/markdown`, and the kit does not use this package.

The kit also sets these three ESLint rules [D-83, D-84]:

- `no-dupe-keys` is on. If two migrations have the same name, JavaScript keeps only the last one.
- `sort-keys` is off. Sorted object keys in a `migrations` object change the order of the migrations.
- `no-restricted-imports` blocks each import from `zod/*` and from `@cloudflare/vitest-pool-workers`, also from its subpaths [D-16, D-32, D-84].

`eslint.config.js`:

```js
// The ESLint configuration (D-83). The ESLint rules are the rules of the ESLint configuration of
// Zeg, without zeg/library and zeg/markdown. The kit sets three ESLint rules (D-84). Prettier sets
// the layout (see .prettierrc.json). ESLint finds code that is hard to read or that can be wrong.
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

// The files *.config.js run in Node.js. All other code runs in workerd.
const NODE_FILES = ['*.config.js'];

export default defineConfig([
  // ESLint ignores node_modules/ by default. The tools of the kit write the files in coverage/, dist/, and .wrangler/.
  globalIgnores(['coverage/', 'dist/', '.wrangler/']),

  {
    name: 'kit/javascript',
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // Braces for the body of each if, else, for, while, and do statement
      curly: ['error', 'all'],
      // Readability
      'no-nested-ternary': 'error',
      'no-else-return': ['error', { allowElseIf: false }],
      'no-lonely-if': 'error',
      'no-unneeded-ternary': 'error',
      'no-implicit-coercion': 'error',
      'no-multi-assign': 'error',
      'no-sequences': 'error',
      'no-param-reassign': 'error',
      'one-var': ['error', 'never'],
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': ['error', 'always'],
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'dot-notation': 'error',
      yoda: 'error',
      'max-params': ['error', 4],
      // Code that can be wrong
      eqeqeq: ['error', 'always'],
      'consistent-return': 'error',
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-unused-expressions': 'error',
      'no-useless-return': 'error',
      'no-useless-concat': 'error',
      'no-useless-rename': 'error',
      'no-undef-init': 'error',
      'no-lone-blocks': 'error',
      'prefer-object-has-own': 'error',
      // Two migrations with the same name: JavaScript keeps only the last one (D-83).
      'no-dupe-keys': 'error',
      // Sorted object keys in a migrations object change the order of the migrations (D-83).
      'sort-keys': 'off',
      // The kit uses the classic zod API (D-32) and the Workers Vitest plugin (D-16). This rule blocks each import from zod/* and from @cloudflare/vitest-pool-workers (D-84).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['zod/*'], message: 'Use the classic API from "zod" (D-32).' },
            {
              group: ['@cloudflare/vitest-pool-workers', '@cloudflare/vitest-pool-workers/*'],
              message: 'Use @cloudflare/vitest-plugin (D-16).',
            },
          ],
        },
      ],
    },
  },

  // Code that runs in workerd: the Worker and the tests
  {
    name: 'kit/globals-worker',
    files: ['**/*.js'],
    ignores: NODE_FILES,
    languageOptions: { globals: globals.serviceworker },
  },
  {
    name: 'kit/globals-node',
    files: NODE_FILES,
    languageOptions: { globals: globals.nodeBuiltin },
  },
]);
```

### 2.8 .github/workflows/check.yml

`npm ci` in the workflow fails until the owner makes the repository `otar/durable-events` public [D-11]. The action versions are the versions of the Zeg workflow. If the workflow runs for more than 15 minutes, GitHub Actions stops it (`timeout-minutes`).

`.github/workflows/check.yml`:

```yaml
# Runs the check script on each push and each pull request (D-90).
name: check

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run check
```

## 3. The Worker entry

`src/index.js`:

```js
// The Worker entry (D-120). It calls Zeg() and setupDurableEvents(), exports the Durable Object
// classes, and handles the requests and the cron trigger.
import { Zeg } from '@otar/zeg';
import { ConsumerError, redeliver, setupDurableEvents, stats } from 'durable-events';
import { router } from './http/router.js';
import { errorFields } from './lib/log.js';
import { background } from './middleware/background.js';
import { logDispatch } from './middleware/logDispatch.js';
import { traceDispatch } from './middleware/traceDispatch.js';

// Zeg needs the glob output without the option "import" (fact 3 of docs/decisions.md).
Zeg({
  commands: import.meta.glob('./commands/*.js', { eager: true }),
  queries: import.meta.glob('./queries/*.js', { eager: true }),
  middleware: [logDispatch, background, traceDispatch],
});

// durable-events needs the default export of each file (fact 3 of docs/decisions.md).
setupDurableEvents({
  events: import.meta.glob('./events/*.js', { eager: true, import: 'default' }),
  consumers: import.meta.glob('./consumers/*.js', { eager: true, import: 'default' }),
});

export { EventStore } from 'durable-events';
export { UsersReadModel } from './read-models/UsersReadModel.js';

export default {
  fetch(request) {
    return router.fetch(request);
  },

  // The cron trigger calls this function. It delivers the stopped deliveries again (D-79). If the
  // project has no consumers, remove this function and the cron trigger. Without consumers,
  // redeliver() throws a USAGE error.
  async scheduled() {
    const { errors } = await redeliver({ limit: 50 });
    for (const { aggregateUlid, error } of errors) {
      console.error({
        message: 'redelivery failed',
        aggregateUlid,
        error: error instanceof ConsumerError ? error.toJSON() : errorFields(error),
      });
    }
    const { stoppedDeliveries } = await stats();
    if (stoppedDeliveries > 0) {
      console.warn({ message: 'stopped deliveries', stoppedDeliveries });
    }
  },
};
```

- The order is: `Zeg()`, `setupDurableEvents()`, the class exports, and the default export [D-126]. The two setup calls run when the module loads.
- Zeg and durable-events need different glob forms (fact 3). Each glob reads only the top level of its folder (`*.js`). Thus Zeg and durable-events do not get a file in a subfolder of a glob folder [D-123].
- `fetch()` gives only the request to the router. A handler imports `env` from `'cloudflare:workers'` [D-26].
- Each Durable Object class is a named export of this file. Each class also has an entry in `exports` and in `durable_objects.bindings` of `wrangler.jsonc` [D-61].
- The cron trigger of D-79 calls `scheduled()`. `scheduled()` writes log lines [D-77].

## 4. HTTP

`src/http/` contains only the router, the routes, and the problem responses. The route helpers are in `src/lib/request.js` (section 10) [D-48, D-121].

### 4.1 src/http/router.js

`src/http/router.js`:

```js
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
```

- The `Router` export of itty-router has no default 404. The function in the option `finally` returns a 404 problem response for each request that no route handles (fact 21) [D-40].
- A request outside `/api` that matches no file in `public/` also comes to the Worker [D-78]. The base path `/api` does not match this request. Thus the request also gets the 404 problem response.
- `router.js` contains the list of all routes. The route functions for one aggregate type are in one file, for example `users.js` for the user [D-47].

### 4.2 src/http/problem.js

`src/http/problem.js`:

```js
// Problem responses in the form of RFC 9457, application/problem+json (D-42).
import { ConcurrencyError } from 'durable-events';
import { ZodError } from 'zod';
import { DomainRuleError, NotFoundError } from '../lib/errors.js';
import { errorFields } from '../lib/log.js';

const TITLES = {
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  500: 'Internal Server Error',
};

// Returns a problem response. `extra` contains more members, for example `errors`.
export function problem(status, code, detail, extra = {}) {
  return Response.json(
    { type: 'about:blank', title: TITLES[status], status, detail, code, ...extra },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );
}

// Returns the 404 problem response for a request that no route handles (D-40).
export function notFound() {
  return problem(404, 'NOT_FOUND', 'No route handles this request.');
}

// Changes an error into a problem response (D-43). This function writes only an error with status
// 500 to the log. The other errors are expected results of a request, for example input that is
// not valid (D-72).
export function toProblem(error) {
  if (error instanceof ZodError) {
    return problem(400, 'VALIDATION', 'The request is not valid.', {
      errors: error.issues.map(({ path, code, message }) => ({ path, code, message })),
    });
  }
  if (error instanceof NotFoundError) {
    return problem(404, 'NOT_FOUND', error.message);
  }
  if (error instanceof DomainRuleError) {
    return problem(409, 'DOMAIN_RULE', error.message);
  }
  if (error instanceof ConcurrencyError) {
    return problem(409, 'CONCURRENCY', 'Another request changed the resource first.');
  }
  switch (error?.code) {
    case 'INVALID_ULID':
    case 'AGGREGATE_TYPE_MISMATCH':
      return problem(404, 'NOT_FOUND', 'The resource does not exist.');
    case 'AGGREGATE_FORGOTTEN':
      return problem(410, 'GONE', 'The data of the resource is erased.');
    case 'PAYLOAD_TOO_LARGE':
      return problem(413, 'PAYLOAD_TOO_LARGE', 'The request is too large.');
  }
  console.error({ message: 'request failed', error: errorFields(error) });
  return problem(500, 'INTERNAL', 'An internal error occurred.');
}
```

The members of a problem response are `type`, `title`, `status`, `detail`, and `code` [D-42]. The response for a validation error also has the member `errors`. Example:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "The request is not valid.",
  "code": "VALIDATION",
  "errors": [{ "path": ["email"], "code": "invalid_format", "message": "Invalid email address" }]
}
```

`toProblem()` is the function in the option `catch` of the router. It writes only an error with status 500 to the log. The log line contains the full error [D-72]. For status 500, `detail` does not contain the text of the error [D-43]. `test/http/problem.test.js` makes sure that the response for each error gets the status and the code of D-43 (section 12) [D-86].

### 4.3 src/http/users.js

`src/http/users.js`:

```js
// The routes of the example (D-45). A route validates the body and the query string with zod, and
// the path ULID with pathUlid() (D-30, D-35). Then it makes a message and dispatches the message
// (D-21). The route helpers are in src/lib/request.js (D-48).
import { query } from '@otar/zeg';
import { ulid } from 'durable-events';
import { z } from 'zod';
import ChangeUserEmail from '../commands/ChangeUserEmail.js';
import RegisterUser from '../commands/RegisterUser.js';
import { emailSchema, ulidSchema } from '../lib/schemas.js';
import GetUser from '../queries/GetUser.js';
import ListUsers from '../queries/ListUsers.js';
import { pathUlid, readBody, runCommand } from '../lib/request.js';

const registerUserBody = z.object({ email: emailSchema, ulid: ulidSchema.optional() });

// Registers a user: POST /api/users (D-45). The request body can contain the ULID of the new user
// (D-34).
export async function registerUser(request) {
  const body = await readBody(request, registerUserBody);
  const userUlid = body.ulid ?? ulid();
  const delivered = await runCommand(new RegisterUser({ userUlid, email: body.email }));
  return Response.json({ ulid: userUlid }, { status: delivered ? 201 : 202 });
}

const changeUserEmailBody = z.object({ email: emailSchema });

// Changes the email address of a user: PUT /api/users/:ulid/email (D-45).
export async function changeUserEmail(request) {
  const userUlid = pathUlid(request.params.ulid);
  const body = await readBody(request, changeUserEmailBody);
  const delivered = await runCommand(new ChangeUserEmail({ userUlid, email: body.email }));
  return new Response(null, { status: delivered ? 204 : 202 });
}

// Returns one user: GET /api/users/:ulid (D-45).
export async function getUser(request) {
  const userUlid = pathUlid(request.params.ulid);
  return Response.json(await query(new GetUser({ userUlid })));
}

const listUsersQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  after: ulidSchema.optional(),
});

// Returns one page of users: GET /api/users?limit=20&after=<ULID> (D-45, D-46).
export async function listUsers(request) {
  const { limit, after } = listUsersQuery.parse(request.query);
  return Response.json(await query(new ListUsers({ limit, after })));
}
```

Each route does these steps, in this order [D-48]:

1. If the path has a ULID, the route gets it with `pathUlid()`. If the ULID is not valid, `pathUlid()` throws a `NotFoundError`, and the response gets status 404 [D-35].
2. The route validates the body with `readBody()` and the query string with `schema.parse(request.query)` [D-30]. If the input is not valid, `readBody()` or `schema.parse()` throws a `ZodError`, and the response gets status 400 [D-37, D-43].
3. The route makes a message with `new` and puts all request data into it [D-26, D-33].
4. A route for a write calls `runCommand()`. A route for a read calls `query()`. The route does not load an aggregate, and it does not read a read model [D-21].
5. The route returns the response of D-45. After a `ConsumerError`, the response of a write gets status 202 and the normal body [D-44]. For `PUT`, the response has no body, because the normal response (204) has no body [D-49].

## 5. Commands and queries

The rules of a pair:

- `src/commands/` and `src/queries/` contain only pairs: `X.js` and `XHandler.js` [D-121].
- A message class is the default export of its file [D-39]. It has one constructor parameter: an object with named fields [D-33]. A JSDoc `@param` gives the type of each field [D-39].
- A handler class is the default export of its file. The parameter `message` of its method `handle(message)` has the JSDoc type of its message class [D-39].
- A command handler loads or starts one aggregate, calls one method, and calls `save()` [D-22]. It returns nothing, because Zeg gives `undefined` to the caller of `command()` [D-29].
- A command handler for an outside effect uses no aggregate [D-22]. `SendWelcomeEmailHandler` is the example.
- A query handler reads only read models, and it returns plain JSON values [D-23]. If a query handler for one row finds no row, it throws a `NotFoundError` [D-41].
- A handler gets the bindings from `env` of `'cloudflare:workers'` [D-26]. A handler does not call `command()` or `query()` [D-25].

### 5.1 RegisterUser

`src/commands/RegisterUser.js`:

```js
// The command to register a new user. The route validated the fields (D-30).
export default class RegisterUser {
  /** @param {{ userUlid: string, email: string }} fields */
  constructor({ userUlid, email }) {
    this.userUlid = userUlid;
    this.email = email;
  }
}
```

`src/commands/RegisterUserHandler.js`:

```js
// Starts a user, calls register(), and calls save(). The user records UserRegistered (D-22). A
// repeated request with the same ULID and the
// same email address succeeds again (D-36). The handler returns nothing (D-29).
import { ConcurrencyError } from 'durable-events';
import UserAggregateRoot from '../aggregates/UserAggregateRoot.js';
import { DomainRuleError } from '../lib/errors.js';

export default class RegisterUserHandler {
  /** @param {import('./RegisterUser.js').default} message */
  async handle({ userUlid, email }) {
    try {
      await UserAggregateRoot.start(userUlid).register(email).save();
    } catch (error) {
      if (!(error instanceof ConcurrencyError)) {
        throw error;
      }
      // The ULID has events already. If these events are of a user with the same email address, the
      // handler returns. In all other cases, the handler throws a DomainRuleError (D-36).
      const user = await UserAggregateRoot.load(userUlid).catch((cause) => {
        if (cause.code === 'AGGREGATE_TYPE_MISMATCH') {
          return null;
        }
        throw cause;
      });
      if (user?.email !== email) {
        throw new DomainRuleError('Another resource has this ULID.');
      }
    }
  }
}
```

The `catch` branch applies the retry rule of D-36. It is the pattern of the durable-events README, section "A create request that comes again". If `load()` throws `AGGREGATE_TYPE_MISMATCH`, the handler also throws a `DomainRuleError` [D-36]. A route test makes sure that the response then gets status 409 and the code `DOMAIN_RULE` (section 12) [D-86]. A `ConsumerError` of `save()` goes to the route without a change [D-44].

### 5.2 ChangeUserEmail

`src/commands/ChangeUserEmail.js`:

```js
// The command to change the email address of a user. The route validated the fields (D-30).
export default class ChangeUserEmail {
  /** @param {{ userUlid: string, email: string }} fields */
  constructor({ userUlid, email }) {
    this.userUlid = userUlid;
    this.email = email;
  }
}
```

`src/commands/ChangeUserEmailHandler.js`:

```js
// Loads a user, calls changeEmail(), and calls save(). The user records UserEmailChanged (D-22).
import UserAggregateRoot from '../aggregates/UserAggregateRoot.js';

export default class ChangeUserEmailHandler {
  /** @param {import('./ChangeUserEmail.js').default} message */
  async handle({ userUlid, email }) {
    const user = await UserAggregateRoot.load(userUlid);
    await user.changeEmail(email).save();
  }
}
```

If the email address is the same, `changeEmail()` records nothing, and `save()` returns at once [D-52].

### 5.3 SendWelcomeEmail

`src/commands/SendWelcomeEmail.js`:

```js
// The command to send the welcome email to a new user. 50-WelcomeEmailReactor dispatches this
// command (D-57).
export default class SendWelcomeEmail {
  /** @param {{ userUlid: string, email: string, idempotencyKey: string }} fields */
  constructor({ userUlid, email, idempotencyKey }) {
    this.userUlid = userUlid;
    this.email = email;
    this.idempotencyKey = idempotencyKey;
  }
}
```

`src/commands/SendWelcomeEmailHandler.js`:

```js
// A handler for an outside effect: it uses no aggregate (D-22, D-58). The kit has no email
// service. Thus the handler only writes a log line. The log line does not contain the email
// address, because the email address is personal data (D-28). If a project adds an email service,
// the handler must give idempotencyKey to the service. Then a second delivery of the same event
// does not send a second email.
export default class SendWelcomeEmailHandler {
  /** @param {import('./SendWelcomeEmail.js').default} message */
  handle({ userUlid, idempotencyKey }) {
    console.log({ message: 'welcome email', userUlid, idempotencyKey });
  }
}
```

`SendWelcomeEmailHandler` is the handler for an outside effect [D-22, D-58]. Its log line contains `userUlid` and `idempotencyKey`, but not the email address [D-28]. If a project adds an email service, the handler must give `idempotencyKey` to that service [D-28].

### 5.4 GetUser

`src/queries/GetUser.js`:

```js
// The query to get one user from UsersReadModel.
export default class GetUser {
  /** @param {{ userUlid: string }} fields */
  constructor({ userUlid }) {
    this.userUlid = userUlid;
  }
}
```

`src/queries/GetUserHandler.js`:

```js
// Reads one user from the read model (D-23).
import { env } from 'cloudflare:workers';
import { NotFoundError } from '../lib/errors.js';

export default class GetUserHandler {
  /** @param {import('./GetUser.js').default} message */
  async handle({ userUlid }) {
    const user = await env.USERS_READ_MODEL.getByName('global').getUser(userUlid);
    if (user === null) {
      throw new NotFoundError('The user does not exist.');
    }
    return user;
  }
}
```

### 5.5 ListUsers

`src/queries/ListUsers.js`:

```js
// The query to get one page of users from UsersReadModel, in ULID order (D-46).
export default class ListUsers {
  /** @param {{ limit: number, after?: string }} fields */
  constructor({ limit, after }) {
    this.limit = limit;
    this.after = after;
  }
}
```

`src/queries/ListUsersHandler.js`:

```js
// Reads one page of users from the read model (D-23).
import { env } from 'cloudflare:workers';

export default class ListUsersHandler {
  /** @param {import('./ListUsers.js').default} message */
  handle({ limit, after }) {
    return env.USERS_READ_MODEL.getByName('global').listUsers({ limit, after });
  }
}
```

## 6. The aggregate and the events

The rules of an event class:

- Each file in `src/events/` has one class as its default export. The class name is the file name [D-120].
- The class name is stored data. To rename the class, add the old name to `static formerNames` [D-50].
- The constructor has one parameter: an object with named fields, the same form as a message class [D-38]. durable-events does not run the constructor of a stored event [D-51]. It makes the event with `Object.create()` (durable-events `src/events.js`, function `makeEvent`).
- The fields of an event contain only JSON values. An event field must not have the name `meta` or `constructor`. An event class has no zod schema [D-51].

`src/events/UserRegistered.js`:

```js
// A user registered. The class name is stored data. To rename the class, add the old name to
// `static formerNames` (D-50). The constructor has one parameter: an object with named fields (D-38).
export default class UserRegistered {
  /** @param {{ email: string }} fields */
  constructor({ email }) {
    this.email = email;
  }
}
```

`src/events/UserEmailChanged.js`:

```js
// A user changed the email address. The class name is stored data. To rename the class, add the old
// name to `static formerNames` (D-50). The constructor has one parameter: an object with named
// fields (D-38).
export default class UserEmailChanged {
  /** @param {{ email: string }} fields */
  constructor({ email }) {
    this.email = email;
  }
}
```

The rules of an aggregate class:

- The class extends `AggregateRoot` and is the default export of its file in `src/aggregates/` [D-125].
- An aggregate method first makes sure that the rules of the domain permit the change. Then it calls `recordThat()`, and it returns the aggregate. A method that records nothing also returns the aggregate (`this`) [D-52].
- Only `applyEvents()` changes the state. It is synchronous. In `applyEvents()`, a `switch (true)` with `instanceof` cases gives each case the type of its event class [D-80, D-125].
- A field of an aggregate must not have the name `ulid`, `version`, `unsavedEvents`, `recordThat`, `save`, or `withMetadata`.

`src/aggregates/UserAggregateRoot.js`:

```js
// The example aggregate: one user (D-52).
import { AggregateRoot } from 'durable-events';
import UserEmailChanged from '../events/UserEmailChanged.js';
import UserRegistered from '../events/UserRegistered.js';
import { DomainRuleError, NotFoundError } from '../lib/errors.js';

export default class UserAggregateRoot extends AggregateRoot {
  email = null;

  register(email) {
    // The create flow uses start(). Thus the create flow does not get this error. A call of
    // register() on a registered user gets this error (D-52).
    if (this.email !== null) {
      throw new DomainRuleError('The user exists already.');
    }
    return this.recordThat(new UserRegistered({ email }));
  }

  changeEmail(email) {
    // Version 0: the event store has no events for this ULID.
    if (this.version === 0) {
      throw new NotFoundError('The user does not exist.');
    }
    if (email === this.email) {
      return this;
    }
    return this.recordThat(new UserEmailChanged({ email }));
  }

  // This method is the only place that changes the state. It runs when the aggregate records an
  // event, and for each stored event when durable-events loads the aggregate. A switch on
  // `instanceof` gives each case the type of its event class.
  /** @param {import('durable-events').Recorded} event */
  applyEvents(event) {
    switch (true) {
      case event instanceof UserRegistered:
      case event instanceof UserEmailChanged:
        this.email = event.email;
        break;
    }
  }
}
```

## 7. Consumers

The rules of a consumer:

- The file name has two digits, a hyphen, and a name [D-50]. The digits set the order of the consumers. A projection uses a lower number than a reactor [D-124].
- The class extends `EventConsumer` and is the default export of its file. The parameter `event` of `handle(event)` has the JSDoc type `import('durable-events').Recorded` [D-80].
- A projection writes with a version guard [D-56].
- A reactor has `static replay = false`. It gives `event.meta.eventUlid` as the idempotency key, and it waits for the command [D-57, D-59].

`src/consumers/10-UsersProjection.js`:

```js
// Writes each user event to UsersReadModel (D-56).
import { env } from 'cloudflare:workers';
import { EventConsumer } from 'durable-events';
import UserEmailChanged from '../events/UserEmailChanged.js';
import UserRegistered from '../events/UserRegistered.js';

export default class UsersProjection extends EventConsumer {
  /** @param {import('durable-events').Recorded} event */
  async handle(event) {
    switch (true) {
      case event instanceof UserRegistered:
      case event instanceof UserEmailChanged:
        await env.USERS_READ_MODEL.getByName('global').putUser({
          ulid: event.meta.aggregateUlid,
          email: event.email,
          version: event.meta.version,
        });
        break;
    }
  }
}
```

`src/consumers/50-WelcomeEmailReactor.js`:

```js
// Dispatches SendWelcomeEmail for each new user (D-57). The consumer waits for the command. Thus
// the delivery gets the error if the command fails (D-59).
import { command } from '@otar/zeg';
import { EventConsumer } from 'durable-events';
import SendWelcomeEmail from '../commands/SendWelcomeEmail.js';
import UserRegistered from '../events/UserRegistered.js';

export default class WelcomeEmailReactor extends EventConsumer {
  // replay() does not run this consumer, because a replay must not send the emails again.
  static replay = false;

  /** @param {import('durable-events').Recorded} event */
  async handle(event) {
    if (!(event instanceof UserRegistered)) {
      return;
    }
    await command(
      new SendWelcomeEmail({
        userUlid: event.meta.aggregateUlid,
        email: event.email,
        idempotencyKey: event.meta.eventUlid,
      }),
    );
  }
}
```

## 8. The read-model class and its migrations

The rules of a read-model class:

- The class extends `DurableObject` and is a named export. The Worker entry exports it again [D-61].
- The constructor calls `runMigrations()` inside `ctx.blockConcurrencyWhile()`. The constructor does not catch an error from `runMigrations()` [D-63].
- Each RPC method returns plain JSON values [D-65]. Each RPC method has a JSDoc `@param` and a JSDoc `@returns`. Thus the callers get the types [D-66, D-80]. A method that returns nothing has `@returns {void}`, for example `putUser()`. A JSDoc `@type` cast gives the type of the rows of `sql.exec()` [D-66].
- The Worker gets a new stub for each call: `env.USERS_READ_MODEL.getByName('global')` [D-62].

`src/read-models/UsersReadModel.js`:

```js
// The read-model class of the users (D-60). One named instance, 'global', keeps all users (D-62).
import { DurableObject } from 'cloudflare:workers';
import { runMigrations } from 'durable-migrations';
import { migrations } from './UsersReadModel.migrations.js';

/** @typedef {{ ulid: string, email: string }} User */

export class UsersReadModel extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Do not catch an error from runMigrations(). Then no request gets the old schema (D-63).
    ctx.blockConcurrencyWhile(async () => {
      runMigrations(ctx.storage, migrations);
    });
  }

  // Writes a user for 10-UsersProjection. The version guard keeps the row if an event comes again, or
  // if an older event comes (D-56).
  /**
   * @param {{ ulid: string, email: string, version: number }} user
   * @returns {void}
   */
  putUser({ ulid, email, version }) {
    this.ctx.storage.sql.exec(
      `INSERT INTO users (ulid, email, version) VALUES (?, ?, ?)
       ON CONFLICT (ulid) DO UPDATE SET email = excluded.email, version = excluded.version
       WHERE excluded.version > users.version`,
      ulid,
      email,
      version,
    );
  }

  // Returns one user for GetUserHandler, or null for an unknown ULID.
  /**
   * @param {string} ulid
   * @returns {User | null}
   */
  getUser(ulid) {
    const [user] = /** @type {User[]} */ (
      this.ctx.storage.sql.exec('SELECT ulid, email FROM users WHERE ulid = ?', ulid).toArray()
    );
    return user ?? null;
  }

  // Returns one page of users for ListUsersHandler, after the ULID `after`, in ULID order (D-46).
  /**
   * @param {{ limit: number, after?: string }} page
   * @returns {{ users: User[], next: string | null }}
   */
  listUsers({ limit, after }) {
    const rows = /** @type {User[]} */ (
      this.ctx.storage.sql
        .exec(
          'SELECT ulid, email FROM users WHERE ulid > ? ORDER BY ulid LIMIT ?',
          after ?? '',
          limit + 1,
        )
        .toArray()
    );
    const users = rows.slice(0, limit);
    return { users, next: rows.length > limit ? users.at(-1).ulid : null };
  }
}
```

The migrations file is next to the class [D-64].

`src/read-models/UsersReadModel.migrations.js`:

```js
// @ts-check

// The migrations of UsersReadModel (D-64). Add a new migration only at the end. Do not change,
// move, or remove a deployed migration. AGENTS.md gives all rules of durable-migrations.

/** @type {Record<string, string>} */
export const migrations = {
  create_users: `
    CREATE TABLE users (
      ulid    TEXT PRIMARY KEY,
      email   TEXT NOT NULL,
      version INTEGER NOT NULL
    );
  `,
};
```

The rules of a migrations file come from the durable-migrations README, section Rules. `AGENTS.md` gives all of them [D-64]. The most important rules:

- Add a new migration only at the end of the object. Do not change, move, or remove a deployed migration.
- Do not use `BEGIN`, `COMMIT`, `ROLLBACK`, or `SAVEPOINT`.
- Do not put a comment or an extra semicolon after the last statement of a migration.

## 9. Zeg middleware

The three functions come from `examples/basic-worker/` of `otar/zeg` [D-70]. The order in `Zeg()` is `logDispatch`, `background`, `traceDispatch`.

`src/middleware/logDispatch.js`:

```js
// Writes one log line for each dispatch (D-72). This function is a copy of logDispatch of the Zeg
// example Worker. The copy writes each log line as one JSON object, not as a text line (D-77). The
// route writes the errors (D-72). Thus this function writes only the class name and the code of an
// error.
export async function logDispatch(message, next, { kind, key }) {
  const start = Date.now();
  try {
    const result = await next();
    console.log({ message: 'dispatch', kind, key, ms: Date.now() - start, result: 'ok' });
    return result;
  } catch (error) {
    console.log({
      message: 'dispatch',
      kind,
      key,
      ms: Date.now() - start,
      result: 'error',
      error: { name: error?.name, code: error?.code },
    });
    throw error;
  }
}
```

`src/middleware/background.js`:

```js
// This function is a copy of background of the Zeg example Worker. The copy writes each log line as
// one JSON object, not as a text line (D-77).
import { waitUntil } from 'cloudflare:workers';
import { errorFields } from '../lib/log.js';

// Runs a command in the background if its class has `static background = true` (D-71). The
// handler starts at once, but command() does not wait for it. waitUntil() keeps the Worker alive
// until the handler completes. The caller does not get an error of the handler. Thus this function
// writes the error to the log. This log write is an exception to the rule of D-72 that only the
// route writes an error to the log.
export function background(message, next, { kind, key }) {
  if (kind !== 'command' || message.constructor.background !== true) {
    return next();
  }
  const work = next().catch((error) => {
    console.error({ message: 'background command failed', kind, key, error: errorFields(error) });
  });
  waitUntil(work);
  return undefined;
}
```

`src/middleware/traceDispatch.js`:

```js
// This function is a copy of traceDispatch of the Zeg example Worker (D-70).
import { tracing } from 'cloudflare:workers';

// Runs each dispatch in a span, for example "command ./commands/RegisterUser". If traces are
// off, the span contains no data (D-77).
export function traceDispatch(message, next, { kind, key }) {
  return tracing.enterSpan(`${kind} ${key}`, () => next());
}
```

- `logDispatch` writes each log line as one object, in place of the text line of the example [D-70, D-77]. For a failed dispatch, the field `result` is `'error'`. A separate field `error` contains `name` and `code` [D-72].
- `background` also writes each log line as one object, in place of a text line [D-77]. No caller gets the error of a background command. Thus `background` writes the error to the log [D-71, D-72].
- `traceDispatch` is the same as in the example.

In a request, only the route writes an error to the log [D-72]. Here, "the route" includes the route helper `runCommand()` and the function `toProblem()` in the option `catch` of the router. `background` is the first exception. The second exception is the durable-events pattern "A reactor that makes a new aggregate" [D-59]. In this pattern, the consumer writes `error.toJSON()`. The example has no such reactor.

The log lines of the kit [D-77]:

| `message` | Level | Writer | Other fields |
| --- | --- | --- | --- |
| `dispatch` | `log` | `logDispatch` | `kind`, `key`, `ms`, `result` (`ok` or `error`), `error` (`name`, `code`) |
| `request failed` | `error` | `toProblem()` | `error` (the fields of `errorFields()`) |
| `consumer failed` | `error` | `runCommand()` | `error` (`ConsumerError.toJSON()`) |
| `background command failed` | `error` | `background` | `kind`, `key`, `error` |
| `redelivery failed` | `error` | `scheduled()` | `aggregateUlid`, `error` |
| `stopped deliveries` | `warn` | `scheduled()` | `stoppedDeliveries` |
| `welcome email` | `log` | `SendWelcomeEmailHandler` | `userUlid`, `idempotencyKey` |

## 10. Helpers and shared zod schemas

The helpers and the shared zod schemas are in `src/lib/`, outside the glob folders [D-121].

`src/lib/errors.js`:

```js
// The error classes of the domain (D-41). toProblem() changes an error of each class into a problem
// response with a status (D-43).

// A query or a command does not find its aggregate or its row. A route also throws this error for
// a path ULID that is not valid. The response gets status 404.
export class NotFoundError extends Error {
  name = 'NotFoundError';
}

// An aggregate method or a command handler refuses the command, because a rule of the domain
// does not permit it. The response gets status 409.
export class DomainRuleError extends Error {
  name = 'DomainRuleError';
}
```

`src/lib/log.js`:

```js
// Each log line of the kit is one object (D-77). Workers Logs indexes the fields of each object.

// Returns the fields of an error for a log line. JSON.stringify() of an Error gives "{}". The
// field `cause` has the fields of the cause, up to a depth of 3.
export function errorFields(error, depth = 0) {
  if (!(error instanceof Error)) {
    return { value: String(error) };
  }
  return {
    name: error.name,
    message: error.message,
    code: 'code' in error ? error.code : undefined,
    stack: error.stack,
    ...(error.cause === undefined || depth >= 3
      ? {}
      : { cause: errorFields(error.cause, depth + 1) }),
  };
}
```

`errorFields()` returns the fields of an error for a log line. The field `cause` contains the fields of `error.cause`, to a depth of 3. If the error has no cause, the result has no field `cause`. durable-events puts the original error into `cause`, for example for a failed upcaster. Thus the log line for status 500 also shows the cause of the error [D-72].

`src/lib/request.js`:

```js
// The route helpers (D-48).
import { command } from '@otar/zeg';
import { ConsumerError, isUlid } from 'durable-events';
import { ZodError } from 'zod';
import { NotFoundError } from './errors.js';

// Validates the body with a zod schema and returns the result. If the body is not JSON, this
// function throws a ZodError with one issue (D-37). The response then gets status 400, the same as
// for a body with wrong fields (D-43).
export async function readBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new ZodError([
      { code: 'custom', path: [], message: 'The body is not JSON.', input: null },
    ]);
  }
  return schema.parse(body);
}

// Returns a ULID from a path parameter. If the ULID is not valid, this function throws a
// NotFoundError, and the response gets status 404 (D-35).
export function pathUlid(value) {
  if (!isUlid(value)) {
    throw new NotFoundError('The resource does not exist.');
  }
  return value;
}

// Dispatches a command and returns true. After a ConsumerError, it returns false: the event store
// contains the events, but a consumer failed. It throws each other error again. The cron trigger
// delivers the events again (D-44).
export async function runCommand(message) {
  try {
    await command(message);
    return true;
  } catch (error) {
    if (!(error instanceof ConsumerError)) {
      throw error;
    }
    console.error({ message: 'consumer failed', error: error.toJSON() });
    return false;
  }
}
```

`src/lib/request.js` contains the route helpers [D-48]:

- If the body is not JSON, `readBody()` throws a `ZodError` with one issue: "The body is not JSON." [D-37]. Thus for each error in the body, the response gets status 400 and the code `VALIDATION` [D-43]. The response for an error in the query string is the same.
- `pathUlid()` applies the `isUlid()` check of D-35. It does not use zod, because the response for a `ZodError` gets status 400.
- `runCommand()` applies the rule of D-44. After a `ConsumerError`, it writes `error.toJSON()` to the log and returns `false`. Then the response of the route gets status 202.

`src/lib/schemas.js`:

```js
// zod schemas that more than one route uses (D-30, D-121).
import { isUlid } from 'durable-events';
import { z } from 'zod';

export const emailSchema = z.email();

// This schema accepts only the ULID form of durable-events: 26 capital Crockford base32 characters.
export const ulidSchema = z.string().refine(isUlid, { message: 'Expected a ULID.' });
```

## 11. Static assets

`public/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>morning-fire</title>
  </head>
  <body>
    <h1>morning-fire</h1>
    <p>A starter kit for Cloudflare Workers. The JSON API is under <code>/api</code>.</p>
    <table>
      <thead>
        <tr>
          <th>Route</th>
          <th>Body</th>
          <th>Success</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>POST /api/users</code></td>
          <td><code>{ "email": "...", "ulid": "..." }</code> (the ULID is optional)</td>
          <td>201 <code>{ "ulid": "..." }</code></td>
        </tr>
        <tr>
          <td><code>PUT /api/users/:ulid/email</code></td>
          <td><code>{ "email": "..." }</code></td>
          <td>204</td>
        </tr>
        <tr>
          <td><code>GET /api/users/:ulid</code></td>
          <td>none</td>
          <td>200 <code>{ "ulid": "...", "email": "..." }</code></td>
        </tr>
        <tr>
          <td><code>GET /api/users?limit=20&amp;after=:ulid</code></td>
          <td>none</td>
          <td>200 <code>{ "users": [...], "next": "..." }</code></td>
        </tr>
      </tbody>
    </table>
    <p>
      Each response for an error has the content type <code>application/problem+json</code> (RFC
      9457).
    </p>
  </body>
</html>
```

## 12. Tests

The rules of the tests:

- The tests are in `test/`, with the same folders as `src/` [D-85]. A test file has the name of its source file and the extension `.test.js` [D-88].
- `test/setup.js` imports `'cloudflare:test'`. Thus `src/index.js` runs before the tests of each file, and it calls `Zeg()` and `setupDurableEvents()` [D-88].
- Each test file gets its own module state and its own storage [D-89].
- Each `Zeg()` call replaces all pairs and all middleware functions. Thus a `Zeg()` call in a test replaces the handlers of `src/index.js` for the tests that come after this call in that file [D-89].
- A test does not use `vi.resetModules()`. A reset makes new class objects, and then `instanceof` fails [D-89].

The test layers [D-86]:

| Layer | File | Method |
| --- | --- | --- |
| Aggregate | `test/aggregates/UserAggregateRoot.test.js` | `fromHistory()`, then a method, then `unsavedEvents` |
| Consumer | `test/consumers/*.test.js` | `testEvent()`, then `handle()` |
| Read-model class | `test/read-models/UsersReadModel.test.js` | A new object for each test. The rows of `_migrations` agree with the migrations file. Each RPC method has a test. |
| Route | `test/http/users.test.js` | `exports.default.fetch()` from `'cloudflare:workers'` |
| Problem response | `test/http/problem.test.js` | `toProblem()` with a fake error, then the status, the `code`, and the members of the problem response |
| Cron | `test/index.test.js` | `exports.default.scheduled()` from `'cloudflare:workers'` |

The aggregate test of a new user starts with `fromHistory()` and no events, not with `start()`. The read-model test compares the number of rows in `_migrations` with the number of migrations (durable-migrations `docs/test-and-deploy.md`, section "Do a test with Vitest").

`test/http/problem.test.js` calls `toProblem()` with a fake error for each error of D-43. For status 500, `toProblem()` must also write one log line, and `detail` must not contain the text of the error. The test makes sure of these two results [D-86]. The fake error for status 500 has a cause. Thus the test also makes sure that the log line contains `error.cause.message`.

A route test in `test/http/users.test.js` sends a `POST` with the ULID of an aggregate of another aggregate type. The response gets status 409 and the code `DOMAIN_RULE` [D-36]. The test makes this aggregate with a test-only aggregate class, `OtherAggregateRoot` [D-86].

`test/index.test.js` is the cron test. The type of `exports.default` has no method `scheduled()`. Thus the cron test casts `exports.default` with JSDoc, first to `unknown` and then to `{ scheduled(): Promise<unknown> }`. This form passes the type check [D-86]. The cron test does not import `src/index.js`. `failWelcomeEmail()` gives the three middleware functions to `Zeg()`, because each `Zeg()` call replaces them [D-89].

`test/setup.js`:

```js
// The import of 'cloudflare:test' runs src/index.js before the tests of each file. Thus Zeg() and
// setupDurableEvents() run before each test file.
import 'cloudflare:test';
```

`test/aggregates/UserAggregateRoot.test.js`:

```js
import { ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import UserAggregateRoot from '../../src/aggregates/UserAggregateRoot.js';
import UserEmailChanged from '../../src/events/UserEmailChanged.js';
import UserRegistered from '../../src/events/UserRegistered.js';
import { DomainRuleError, NotFoundError } from '../../src/lib/errors.js';

// Each test has three parts: the earlier events, a call of an aggregate method, and the expected
// events or the expected error (D-86).
describe('UserAggregateRoot', () => {
  it('records UserRegistered for a new user', () => {
    const user = UserAggregateRoot.fromHistory(ulid(), []);

    user.register('a@example.com');

    expect(user.unsavedEvents).toHaveLength(1);
    expect(user.unsavedEvents[0]).toBeInstanceOf(UserRegistered);
    expect(user.email).toBe('a@example.com');
  });

  it('refuses a second registration', () => {
    const user = UserAggregateRoot.fromHistory(ulid(), [
      new UserRegistered({ email: 'a@example.com' }),
    ]);

    expect(() => user.register('b@example.com')).toThrow(DomainRuleError);
  });

  it('records UserEmailChanged for a new email address', () => {
    const user = UserAggregateRoot.fromHistory(ulid(), [
      new UserRegistered({ email: 'a@example.com' }),
    ]);

    user.changeEmail('b@example.com');

    expect(user.unsavedEvents).toHaveLength(1);
    expect(user.unsavedEvents[0]).toBeInstanceOf(UserEmailChanged);
    expect(user.email).toBe('b@example.com');
  });

  it('records nothing for the same email address', () => {
    const user = UserAggregateRoot.fromHistory(ulid(), [
      new UserRegistered({ email: 'a@example.com' }),
    ]);

    user.changeEmail('a@example.com');

    expect(user.unsavedEvents).toEqual([]);
  });

  it('refuses to change the email address of an unknown user', () => {
    const user = UserAggregateRoot.fromHistory(ulid(), []);

    expect(() => user.changeEmail('a@example.com')).toThrow(NotFoundError);
  });
});
```

`test/consumers/10-UsersProjection.test.js`:

```js
import { env } from 'cloudflare:workers';
import { testEvent, ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import UsersProjection from '../../src/consumers/10-UsersProjection.js';
import UserEmailChanged from '../../src/events/UserEmailChanged.js';
import UserRegistered from '../../src/events/UserRegistered.js';

describe('10-UsersProjection', () => {
  it('keeps the newer email address if an older event comes again', async () => {
    const projection = new UsersProjection();
    const aggregateUlid = ulid();

    await projection.handle(
      testEvent(new UserRegistered({ email: 'a@example.com' }), { aggregateUlid, version: 1 }),
    );
    await projection.handle(
      testEvent(new UserEmailChanged({ email: 'b@example.com' }), { aggregateUlid, version: 2 }),
    );
    await projection.handle(
      testEvent(new UserRegistered({ email: 'a@example.com' }), { aggregateUlid, version: 1 }),
    );

    const user = await env.USERS_READ_MODEL.getByName('global').getUser(aggregateUlid);
    expect(user).toEqual({ ulid: aggregateUlid, email: 'b@example.com' });
  });
});
```

`test/consumers/50-WelcomeEmailReactor.test.js`:

```js
import { Zeg } from '@otar/zeg';
import { testEvent } from 'durable-events';
import { describe, expect, it } from 'vitest';
import SendWelcomeEmail from '../../src/commands/SendWelcomeEmail.js';
import WelcomeEmailReactor from '../../src/consumers/50-WelcomeEmailReactor.js';
import UserRegistered from '../../src/events/UserRegistered.js';

describe('50-WelcomeEmailReactor', () => {
  it('dispatches SendWelcomeEmail with the event ULID as the idempotency key', async () => {
    // A fake handler puts each message into the array `sent`. This Zeg() call replaces the handlers
    // of src/index.js for the tests of this file (D-89).
    const sent = [];
    Zeg({
      commands: {
        './SendWelcomeEmail.js': { default: SendWelcomeEmail },
        './SendWelcomeEmailHandler.js': {
          default: class {
            handle(message) {
              sent.push(message);
            }
          },
        },
      },
    });
    const event = testEvent(new UserRegistered({ email: 'a@example.com' }));

    await new WelcomeEmailReactor().handle(event);

    expect(sent).toEqual([
      new SendWelcomeEmail({
        userUlid: event.meta.aggregateUlid,
        email: 'a@example.com',
        idempotencyKey: event.meta.eventUlid,
      }),
    ]);
  });
});
```

`test/read-models/UsersReadModel.test.js`:

```js
import { runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import { migrations } from '../../src/read-models/UsersReadModel.migrations.js';

// Each test uses a new object. Thus each test starts with an empty database.
const newReadModel = () => env.USERS_READ_MODEL.getByName(ulid());

describe('UsersReadModel', () => {
  it('runs all migrations in a new object', async () => {
    const stub = newReadModel();

    const { tables, applied } = await runInDurableObject(stub, (instance, state) => ({
      tables: state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'")
        .toArray(),
      applied: state.storage.sql.exec('SELECT COUNT(*) AS count FROM _migrations').one().count,
    }));

    expect(tables).toEqual([{ name: 'users' }]);
    expect(applied).toBe(Object.keys(migrations).length);
  });

  it('returns null for an unknown user', async () => {
    expect(await newReadModel().getUser(ulid())).toBeNull();
  });

  it('keeps the row of the higher version', async () => {
    const stub = newReadModel();
    const userUlid = ulid();

    await stub.putUser({ ulid: userUlid, email: 'b@example.com', version: 2 });
    await stub.putUser({ ulid: userUlid, email: 'a@example.com', version: 1 });

    expect(await stub.getUser(userUlid)).toEqual({ ulid: userUlid, email: 'b@example.com' });
  });

  it('lists the users in pages, in ULID order', async () => {
    const stub = newReadModel();
    const ulids = [ulid(), ulid(), ulid()].sort();
    for (const userUlid of ulids) {
      await stub.putUser({ ulid: userUlid, email: `${userUlid}@example.com`, version: 1 });
    }

    const first = await stub.listUsers({ limit: 2 });
    const second = await stub.listUsers({ limit: 2, after: first.next });

    expect(first.users.map((user) => user.ulid)).toEqual(ulids.slice(0, 2));
    expect(first.next).toBe(ulids[1]);
    expect(second.users.map((user) => user.ulid)).toEqual(ulids.slice(2));
    expect(second.next).toBeNull();
  });
});
```

`test/http/users.test.js`:

```js
import { exports } from 'cloudflare:workers';
import { AggregateRoot, ulid } from 'durable-events';
import { describe, expect, it } from 'vitest';
import UserRegistered from '../../src/events/UserRegistered.js';

// Only the tests use this aggregate class. Its aggregate type is OtherAggregateRoot, not
// UserAggregateRoot (D-36, D-86).
class OtherAggregateRoot extends AggregateRoot {
  applyEvents() {}
}

// Sends a request to the Worker, as an end user does (D-86).
function api(method, path, body) {
  return exports.default.fetch(`https://example.com/api${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe('the user routes', () => {
  it('registers a user and reads it', async () => {
    const created = await api('POST', '/users', { email: 'a@example.com' });
    expect(created.status).toBe(201);
    const { ulid: userUlid } = await created.json();

    const read = await api('GET', `/users/${userUlid}`);

    expect(read.status).toBe(200);
    expect(await read.json()).toEqual({ ulid: userUlid, email: 'a@example.com' });
  });

  it('accepts a repeated create request with the same ULID and the same email address', async () => {
    const userUlid = ulid();

    const first = await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });
    const second = await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });
    const other = await api('POST', '/users', { ulid: userUlid, email: 'b@example.com' });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(other.status).toBe(409);
    expect((await other.json()).code).toBe('DOMAIN_RULE');
  });

  it('returns status 409 DOMAIN_RULE for the ULID of an aggregate of another type', async () => {
    const otherUlid = ulid();
    await OtherAggregateRoot.start(otherUlid)
      .recordThat(new UserRegistered({ email: 'a@example.com' }))
      .save();

    const response = await api('POST', '/users', { ulid: otherUlid, email: 'a@example.com' });

    expect(response.status).toBe(409);
    expect((await response.json()).code).toBe('DOMAIN_RULE');
  });

  it('changes the email address of a user', async () => {
    const userUlid = ulid();
    await api('POST', '/users', { ulid: userUlid, email: 'a@example.com' });

    const changed = await api('PUT', `/users/${userUlid}/email`, { email: 'b@example.com' });
    const read = await api('GET', `/users/${userUlid}`);

    expect(changed.status).toBe(204);
    expect(await read.json()).toEqual({ ulid: userUlid, email: 'b@example.com' });
  });

  it('lists the users in pages', async () => {
    await api('POST', '/users', { email: 'list-1@example.com' });
    await api('POST', '/users', { email: 'list-2@example.com' });

    const first = await (await api('GET', '/users?limit=1')).json();
    const second = await (await api('GET', `/users?limit=1&after=${first.next}`)).json();

    expect(first.users).toHaveLength(1);
    expect(second.users).toHaveLength(1);
    expect(second.users[0].ulid > first.users[0].ulid).toBe(true);
  });

  it('returns status 400 with the zod issues for a body that is not valid', async () => {
    const response = await api('POST', '/users', { email: 'not an email' });

    expect(response.status).toBe(400);
    expect(response.headers.get('content-type')).toBe('application/problem+json');
    const problem = await response.json();
    expect(problem.code).toBe('VALIDATION');
    expect(problem.errors[0].path).toEqual(['email']);
  });

  it('returns status 400 for a body that is not JSON', async () => {
    const response = await exports.default.fetch('https://example.com/api/users', {
      method: 'POST',
      body: 'not JSON',
    });

    expect(response.status).toBe(400);
    expect((await response.json()).errors).toEqual([
      { path: [], code: 'custom', message: 'The body is not JSON.' },
    ]);
  });

  it('returns status 404 for a path ULID that is not valid, and for an unknown user', async () => {
    expect((await api('GET', '/users/not-a-ulid')).status).toBe(404);
    expect((await api('GET', `/users/${ulid()}`)).status).toBe(404);
    expect((await api('PUT', `/users/${ulid()}/email`, { email: 'a@example.com' })).status).toBe(
      404,
    );
  });

  it('returns a 404 problem response for a path that no route handles', async () => {
    for (const url of ['https://example.com/api/nothing', 'https://example.com/nothing']) {
      const response = await exports.default.fetch(url);
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toBe('application/problem+json');
    }
  });
});
```

`test/http/problem.test.js`:

```js
import { ZegError } from '@otar/zeg';
import { ConcurrencyError, DurableEventsError } from 'durable-events';
import { describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { toProblem } from '../../src/http/problem.js';
import { DomainRuleError, NotFoundError } from '../../src/lib/errors.js';

// Each test calls toProblem() with a fake error and makes sure that the result agrees with D-42,
// D-43, and D-72.
describe('toProblem', () => {
  async function problemOf(error) {
    const response = toProblem(error);
    expect(response.headers.get('content-type')).toBe('application/problem+json');
    const body = await response.json();
    expect(body).toMatchObject({ type: 'about:blank', status: response.status });
    expect(body.title).toEqual(expect.any(String));
    return { status: response.status, body };
  }

  it('returns status 400 VALIDATION with the zod issues', async () => {
    const error = new ZodError([
      { code: 'custom', path: ['email'], message: 'Not valid.', input: 'x' },
    ]);

    const { status, body } = await problemOf(error);

    expect(status).toBe(400);
    expect(body.code).toBe('VALIDATION');
    expect(body.errors).toEqual([{ path: ['email'], code: 'custom', message: 'Not valid.' }]);
  });

  it('returns status 404 NOT_FOUND for a NotFoundError', async () => {
    const { status, body } = await problemOf(new NotFoundError('The user does not exist.'));

    expect(status).toBe(404);
    expect(body.code).toBe('NOT_FOUND');
    expect(body.detail).toBe('The user does not exist.');
  });

  it('returns status 409 DOMAIN_RULE for a DomainRuleError', async () => {
    const { status, body } = await problemOf(new DomainRuleError('The user exists already.'));

    expect(status).toBe(409);
    expect(body.code).toBe('DOMAIN_RULE');
  });

  it('returns status 409 CONCURRENCY for a ConcurrencyError', async () => {
    const error = new ConcurrencyError({
      aggregateType: 'UserAggregateRoot',
      aggregateUlid: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      expectedVersion: 0,
      actualVersion: 1,
    });

    const { status, body } = await problemOf(error);

    expect(status).toBe(409);
    expect(body.code).toBe('CONCURRENCY');
  });

  it.each(
    /** @type {const} */ ([
      ['INVALID_ULID', 404, 'NOT_FOUND'],
      ['AGGREGATE_TYPE_MISMATCH', 404, 'NOT_FOUND'],
      ['AGGREGATE_FORGOTTEN', 410, 'GONE'],
      ['PAYLOAD_TOO_LARGE', 413, 'PAYLOAD_TOO_LARGE'],
    ]),
  )('returns the status for the error code %s', async (errorCode, expectedStatus, expectedCode) => {
    const { status, body } = await problemOf(new DurableEventsError(errorCode, 'A fake error.'));

    expect(status).toBe(expectedStatus);
    expect(body.code).toBe(expectedCode);
  });

  it('returns status 500 INTERNAL, writes a log line, and hides the text of the error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Secret text of the error.', { cause: new Error('The cause.') });

    const { status, body } = await problemOf(error);

    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL');
    expect(body.detail).not.toContain('Secret');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toMatchObject({
      message: 'request failed',
      error: {
        name: 'Error',
        message: 'Secret text of the error.',
        cause: { message: 'The cause.' },
      },
    });
    spy.mockRestore();
  });

  it('returns status 500 INTERNAL for a ZegError', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { status, body } = await problemOf(new ZegError('HANDLER_NOT_FOUND', 'A fake error.'));

    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL');
    spy.mockRestore();
  });
});
```

`test/index.test.js`:

```js
import { Zeg } from '@otar/zeg';
import { exports } from 'cloudflare:workers';
import { stats } from 'durable-events';
import { describe, expect, it } from 'vitest';
import { background } from '../src/middleware/background.js';
import { logDispatch } from '../src/middleware/logDispatch.js';
import { traceDispatch } from '../src/middleware/traceDispatch.js';

// These globs read the same files as the globs of src/index.js. A test replaces one handler and
// keeps all other files. Each Zeg() call replaces all middleware functions. Thus the test gives
// the three middleware functions of src/index.js again (D-89).
const commands = import.meta.glob('../src/commands/*.js', { eager: true });
const queries = import.meta.glob('../src/queries/*.js', { eager: true });

function failWelcomeEmail(fail) {
  class FailingHandler {
    handle() {
      throw new Error('The email service is not available.');
    }
  }
  Zeg({
    commands: fail
      ? { ...commands, '../src/commands/SendWelcomeEmailHandler.js': { default: FailingHandler } }
      : commands,
    queries,
    middleware: [logDispatch, background, traceDispatch],
  });
}

// The type of exports.default has no method scheduled(). The JSDoc cast adds this method. Then the
// type check passes (D-86). The test does not import src/index.js.
const worker = /** @type {{ scheduled(): Promise<unknown> }} */ (
  /** @type {unknown} */ (exports.default)
);

describe('the Worker entry', () => {
  it('returns status 202 after a consumer error, and the cron trigger delivers the events again', async () => {
    failWelcomeEmail(true);
    const created = await exports.default.fetch('https://example.com/api/users', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@example.com' }),
    });
    expect(created.status).toBe(202);
    expect((await stats()).stoppedDeliveries).toBe(1);

    failWelcomeEmail(false);
    await worker.scheduled();

    expect((await stats()).stoppedDeliveries).toBe(0);
  });
});
```

## 13. Documents

### 13.1 README.md

`README.md` is for people [D-110]. Each rule for both groups is in `AGENTS.md`. `README.md` links to each of these rules [D-04]. The sections:

1. **morning-fire.** The purpose of the kit in one paragraph, and the list of the libraries [D-02].
2. **Quick start.** "Use this template" or `git clone`, `npm install`, `npm run dev`, and three `curl` requests.
3. **Scripts.** The table of the scripts (section 2.1 of this document).
4. **Architecture.** The jobs of the libraries [D-20] and the flow of a write and a read [D-27].
5. **Folder layout.** The tree of D-120, with one line for each folder.
6. **API.** The routes [D-45], the problem responses [D-42], and the status of each error [D-43].
7. **Deploy.** `npm run deploy` [D-91], and a recipe for a deploy from GitHub Actions with the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
8. **Recipes.** The recipes for people [D-04]:
   - the admin calls `stats()`, `listBehind()`, `redeliver()`, `skip()`, and `replay()` [D-73]
   - enable traces [D-77]
   - secrets with `.dev.vars` and `wrangler secret put` [D-93]
   - a staging environment with `CLOUDFLARE_ENV` [D-93]
   - update a git dependency, update a tool, and run `npx wrangler types` again after an update of `wrangler` [D-17, D-81]. Each update also changes the version list (section 12 of `README.md`) [D-13, D-17].
9. **Rename a project.** The steps: the name in `package.json` and in `wrangler.jsonc`, the title in `public/index.html` and in `README.md`, `npx wrangler types`, and `npm install`. For a project from `git clone`, also change the remote `origin` [D-06].
10. **Limits of the example.** Email addresses are not unique across users. The reservation pattern is the solution [D-53]. One instance of `UsersReadModel` keeps all users [D-62].
11. **Rules for both groups.** Links to the sections of `AGENTS.md` for the event store instances [D-55], `forget()`, the upcaster, and `ETag` [D-73].
12. **Versions.** The version of each package [D-13].
13. **License.** MIT [D-07].

### 13.2 AGENTS.md

`AGENTS.md` is for coding agents [D-111]. Each instruction is one sentence in the imperative, with the condition first [D-117]. The sections:

1. **Read first.** What the kit is, and the definition of done: the check script `npm run check` passes [D-82].
2. **Scripts.** The scripts of section 2.1 of this document, and these facts and rules about the dev server and `vite preview` (fact 18) [D-118]:
   - `vite dev` prints the endpoints of the Local Explorer API.
   - If only the npm process stops (`npm run dev`, `npm run preview`, `npx`, or `npm exec`), the Node.js process of Vite and the `workerd` process continue to run.
   - To stop `vite dev` or `vite preview`, send SIGTERM to the process group, or to the Node.js process of Vite.
   - After a SIGKILL to the Node.js process of Vite, also stop the `workerd` process.
3. **Jobs of the libraries.** The table of D-20 and the flow of D-27.
4. **Checklist.** One line for each rule of sections 3 to 12 of this document. If the rule has a D-ID, give the D-ID. The checklist contains these lines and more:
   - The order in the Worker entry: `Zeg()`, `setupDurableEvents()`, the class exports, and the default export [D-126].
   - `src/commands/` and `src/queries/` contain only pairs [D-121]. Each glob reads only the top level of its folder [D-123].
   - The rules of a route [D-37, D-47, D-48, D-49]. For example, a route does not load an aggregate [D-21].
   - The rules of a pair [D-29, D-39], of an event class [D-38], and of an aggregate class [D-52, D-125].
   - The rules of a consumer [D-124] and of the RPC methods of a read-model class [D-66].
   - The log line of a handler for an outside effect, and the idempotency key [D-28].
   - The rules of the tests [D-86, D-88, D-89], and the ESLint rules [D-84].
   - The place for authentication [D-05, D-114]. The route makes sure that the request is authenticated. Then the route puts the ID of the end user into the message.
   - Use a background command only for work whose loss after an error is acceptable [D-71].
   - The rules of the kit for zod and itty-router [D-32, D-40, D-113].
5. **Recipes.** One recipe for each item of D-112:
   - add a command
   - add a query
   - add an event
   - add a consumer, with the rules of D-59 and the durable-events section "A reactor that makes a new aggregate"
   - add a read-model class: the class, the migrations file, the export in `src/index.js`, the entries in `exports` and `durable_objects.bindings`, `npx wrangler types`, and the tests. If phase 3 uses the block `migrations` (section 2.3 of this document), the recipe also adds a new entry with a new tag.
   - add a migration, with a test on an object with the old schema (durable-migrations `docs/test-and-deploy.md`, section "Do a test with Vitest on an object with the old schema")
   - add a route
   - change an event, with an upcaster and `formerNames`
   - erase personal data with `forget()`
   - guard against lost updates with `ETag` and `If-Match`
   - remove the example, with the rules of D-79 and D-122.
6. **Rules for both groups.** Before the first deploy to production, select the event store instances [D-55].
7. **Forbidden.** The kit forbids these items:
   - an import from `zod/*`, for example `zod/mini` [D-32, D-84]
   - `@cloudflare/vitest-pool-workers` [D-16, D-84]
   - a subclass of `EventStore` [D-54]
   - a call of `command()` or `query()` in a handler or in a Durable Object class [D-25]
   - a background command in a consumer [D-59, D-71]
   - a change, a move, or a removal of a deployed migration [D-64]
   - sorted object keys in a migrations file [D-83]
   - a minified build, or a build without `keepNames` [D-76]
   - request data in a module-level variable [D-26]
   - a helper file in `src/commands/` or in `src/queries/` [D-121]
   - `vi.resetModules()` in a test [D-89]
   - an edit of `worker-configuration.d.ts` by hand [D-81].
8. **Library digest.** For each of the three libraries, the library rules that apply to the kit [D-113]. Each rule links to `node_modules/<package>/README.md` and to the docs on GitHub at the pinned commit. The digest of durable-migrations gives all rules of its section Rules [D-64].

### 13.3 CLAUDE.md

`CLAUDE.md`:

```
@AGENTS.md
```

### 13.4 LICENSE and docs/decisions.md

`LICENSE` is in the kit already [D-07]. `docs/decisions.md` stays in the kit [D-116].

Prettier also formats the Markdown files [D-119]. Prettier formatted `docs/decisions.md` after revision 3. Prettier changed only the layout of this file, for example the columns of the tables. The text did not change. The generation of `docs/syntax.md` also formats `docs/syntax.md` with Prettier. Thus the format check passes for both files in phase 3, until phase 3 deletes `docs/syntax.md` [D-130].

## 14. Prototype result

The prototype was a throwaway project with the files of sections 2 to 12. It differed from the kit in these items:

- It installed the three libraries from local clones at the commits of D-10 (`file:`), not as git dependencies.
- It ran on Node.js 22.23.5, not on the version of `.nvmrc` (24).
- It had no Markdown files. Thus the format check covered no Markdown file.
- The CI workflow did not run on GitHub.

The first run of the prototype gave these results:

| Step | Result |
| --- | --- |
| `npm run check` | Passed: ESLint, the format check, `wrangler types --check`, the type check, 20 of 20 tests in 6 files, and the build |
| `npm run coverage` | Passed. 86% of the lines, 71% of the branches |
| `vite dev` and `curl` | `index.html` 200. `POST` 201, `PUT` 204, `GET` 200, list 200. Unknown paths in and outside `/api`: 404 with `application/problem+json`. A body that is not JSON: 400. The log showed "Migration 1 (create_users) ran" and the log lines of the dispatches. |
| `vite preview` and `curl` | `index.html` 200, `POST /api/users` 201 |
| Build output | `dist/morning_fire/wrangler.json` contains `assets.directory`, `run_worker_first`, `exports`, and the cron trigger |

The phase 2 review did these experiments with a copy of the prototype:

- It replaced the `file:` dependencies with `npm pack` copies of the libraries. A git install gives the same content. `npm run check` passed with 20 of 20 tests. `vite build` passed. With `vite dev` and `curl`, the response to a `POST` got status 201.
- A probe test sent requests to the Worker, and each response got the correct status:
  - a `POST` with the ULID of an aggregate of another aggregate type: 409 `DOMAIN_RULE`
  - a `PUT` with this ULID: 404
  - a `POST` or a `PUT` for a forgotten user: 410
  - `limit=101`: 400
  - a `DELETE`: 404.
- tsc reported each wrong field that the review added to a handler, a message, an RPC call, a consumer, or `scheduled()`. Thus the JSDoc types are effective.
- A cron test with the form of D-86 passed Vitest, the type check, and the format check.
- Four experiments with `npx vite dev` showed how to stop the dev server (fact 18) [D-118]. Three experiments with `npx vite preview` gave the same results for SIGTERM to `npm exec`, to the Node.js process of Vite, and to the process group. One experiment with `npm run dev` and one with `npm run preview` gave the result 5 of fact 18: if only the npm process stops, the Node.js process of Vite and `workerd` continue to run.

When the review replaced the `file:` symlinks with copies, all 6 test files failed with "UsersProjection must be a class that extends EventConsumer". The cause was `node_modules/.vitest-cache`: it kept the old path of durable-events, and the tests loaded a second copy of durable-events. After the review deleted the cache, all 20 tests passed.

Thus phase 3 makes a new install with the git dependencies of D-10. Phase 3 does not copy the `node_modules` folder of the prototype. If a `node_modules/.vitest-cache` folder exists from an older install, phase 3 deletes it. Phase 3 makes sure that the git install of D-10 works, and it runs the test deploy of D-92.

After the corrections of rounds 8 and 9, the prototype gave these results:

| Step               | Result                                                 |
| ------------------ | ------------------------------------------------------ |
| `npm run check`    | Passed: 31 of 31 tests in 7 files, and all other steps |
| `npm run coverage` | Passed. 94% of the lines, 90% of the branches          |

## 15. Choices of this phase

When the owner approves phase 2, the owner also approves these choices and revision 3 of `docs/decisions.md`. Revision 3 gives a D-ID to most of these choices.

1. An event class has one constructor parameter: an object with named fields, the same form as a message class (section 6) [D-38].
2. `src/http/` contains the router, the problem responses, and one route file for each aggregate type. In the example, these are the three files `router.js`, `problem.js`, and `users.js`. The route helpers are in `src/lib/request.js` (sections 4 and 10) [D-47, D-48, D-121].
3. If the body of a request is not JSON, `readBody()` throws a `ZodError` with the issue "The body is not JSON." (section 10) [D-37].
4. After a `ConsumerError`, the response of a `PUT` route gets status 202 and no body (section 4.3) [D-49].
5. The log line of `SendWelcomeEmailHandler` does not contain the email address, because the email address is personal data (section 5.3) [D-28].
6. `background` writes each log line as one object, not as a text line, because of D-77. It writes the error of a background command to the log. This log write is the first exception to the rule of D-72 that only the route writes an error to the log (section 9) [D-71, D-72].
7. Each glob reads only the top level of its folder (`*.js`), because the folders are flat (section 3) [D-120, D-123].
8. The ESLint rules are the rules of the ESLint configuration of Zeg, without the configurations `zeg/library` and `zeg/markdown`. `no-restricted-imports` blocks each import from `zod/*` and from `@cloudflare/vitest-pool-workers`, also from its subpaths (section 2.7) [D-83, D-84].
9. Phase 2 selected the versions of the tools in the second table of D-13. Phase 3 does not select new versions (section 2.1) [D-13].
10. Prettier formats all Markdown files. `docs/decisions.md` is one of these files. Prettier formatted `docs/decisions.md` after revision 3, and it formats `docs/syntax.md` after each generation. Thus the format check passes for both files in phase 3 (section 13.4) [D-119].
11. If the CI workflow runs for more than 15 minutes, GitHub Actions stops it (section 2.8).
12. `jsconfig.json` contains more than D-80 gives. `include` also contains `*.config.js`. `compilerOptions` also contains `noEmit`, `target`, `module`, `moduleResolution`, and `lib` (section 2.6).
