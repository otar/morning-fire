# AGENTS.md

This file is for coding agents (D-111). `README.md` is for people (D-110). `CLAUDE.md` imports this file for Claude Code (D-115).

## Read first

morning-fire is a starter kit for one Cloudflare Worker in JavaScript (D-01). The kit is a template repository. A project starts as a copy of the kit (D-06).

The kit contains a JSON API under `/api`, web routes outside `/api`, static assets from `public/`, the example, and tests (D-01). The example is the users feature: the aggregate `UserAggregateRoot`, its API routes, and its web route (D-45, D-52).

The kit uses Vite with `@cloudflare/vite-plugin`, Zeg, zod, durable-events, durable-migrations, and itty-router (D-02). All source files and test files are `.js` files. TypeScript is only a tool for type checks (D-03, D-80).

#### Definition of done

The work of an agent is done only when the check script `npm run check` passes (D-82).

1. Before you report that the work is done, run `npm run check`.
2. If the check script fails, correct the cause. Then run `npm run check` again.
3. While the check script fails, do not report the work as done.

The check script runs ESLint, the format check, `wrangler types --check`, `tsc --noEmit`, the tests, and the build (D-82). See [Scripts](#scripts).

#### Reasons and terms

`docs/decisions.md` gives the reason for each rule in this file (D-116). An ID in parentheses, for example (D-22), refers to a decision in that file. A fact number, for example fact 3, refers to the section Facts of that file.

- If you need the reason for a rule, read its decision in `docs/decisions.md`.
- To change a decision, change `docs/decisions.md` first. Then change the documents and the code that refer to it.
- In a project, `docs/decisions.md` records the kit (D-116). Change it only to add or change a rule, for example for a new error code (D-41, D-43).
- The rules, the recipes, and the flow in [Jobs of the libraries](#jobs-of-the-libraries) of this file use the names of the example as patterns. When the project changes or removes the example, do not change these names (D-116).
- `README.md` describes the project. After each change, make sure that `README.md` agrees with the code (D-110, D-116).

This file uses the terms of `docs/decisions.md`, section Terms. Each item has one name:

- **Command:** only a Zeg command.
- **Script:** an npm script in `package.json`, for example `check`.
- **Shell command:** each other command line, for example `npx wrangler types`.
- **Check script:** `npm run check` (D-82).
- **Route:** an HTTP method and a path, and the controller that itty-router calls for them (D-47).
- **API route:** a route with a path under `/api`. Its controller returns JSON (D-40).
- **Web route:** a route with a path outside `/api`. Its controller returns an HTML page (D-40).
- **Controller:** the function that itty-router calls for a route. A controller validates the input, makes a message, and dispatches the message (D-48).
- **Import alias:** an import path that starts with `#/`, for example `#/events/UserRegistered.js`. The prefix `#/` stands for the folder `src/`. The field `imports` of `package.json` defines it (D-127).
- **Worker entry:** `src/index.js` (D-120).
- **Read model:** the data that query handlers read. **Read-model class:** the SQLite Durable Object class that keeps one read model (D-60).
- **Instance:** one Durable Object of a Durable Object class, with its own storage. An example is the instance `'global'` of `UsersReadModel` (D-62).
- **Version guard:** a condition of a read-model write. The write changes a row only if the version of the event is higher than the version in the row (D-56).
- **Projection:** a consumer that writes a read model. Its file is in `src/consumers/projections/` (D-124). **Reactor:** a consumer that dispatches a follow-up command. Its file is in `src/consumers/reactors/` (D-124).
- **Problem response:** a response in the form of RFC 9457, with the content type `application/problem+json` (D-42).
- **Error page:** a small HTML page with the status of an error. The web router returns it (D-42). After a `ConsumerError`, the web router returns a page of the same form with status 202 (D-44).
- **Error code:** the value of the property `code` of an error, for example `NOT_FOUND` or `INVALID_ULID`. The error codes of the kit are in D-41. The member `code` of a problem response is a different value (D-43).
- **Log line:** one entry in the log. Each log line of the kit code is one JSON object (D-77).
- **Email address:** the value of the field `email`. The word "email" means a message that a person gets.
- **Outside effect:** a change outside the event store and the read models, for example an email or a call to a webhook.
- **Idempotency key:** a value in a command for an outside effect. The service of the outside effect does the work only one time for one idempotency key (D-28).
- **End user:** a person or a program that sends requests to the API of a project.

## Scripts

| Script | Shell command | Description |
| --- | --- | --- |
| `dev` | `vite dev` | Starts the dev server (D-118). |
| `build` | `vite build` | Builds the Worker into `dist/`. The build does not minify, and it keeps the class names (D-76). |
| `preview` | `vite preview` | Runs the build output locally. Run `npm run build` first. |
| `deploy` | `vite build && wrangler deploy` | Builds and deploys the Worker. The deploy is a task for people. `README.md` gives the steps (D-04, D-91). |
| `test` | `vitest run` | Runs the tests in workerd (D-85). |
| `coverage` | `vitest run --coverage` | Writes a coverage report with Istanbul. The check script does not run it (D-87). |
| `lint` | `eslint --max-warnings 0 .` | Runs ESLint. One warning makes the script fail (D-84). |
| `format` | `prettier --write .` | Formats all files, also the Markdown files (D-119). |
| `format:check` | `prettier --check .` | Makes sure that all files have the Prettier layout (D-119). |
| `typecheck` | `tsc --noEmit -p jsconfig.json` | Does a type check of the JavaScript files with their JSDoc types (D-80). |
| `types` | `wrangler types` | Writes `worker-configuration.d.ts` from `wrangler.jsonc` (D-81). |
| `types:check` | `wrangler types --check` | Makes sure that `worker-configuration.d.ts` agrees with `wrangler.jsonc` and with the workerd version (D-81). |
| `check` | `npm run lint && npm run format:check && npm run types:check && npm run typecheck && npm run test && npm run build` | The check script (D-82). |

- After a change of `wrangler.jsonc`, run `npx wrangler types` (D-81).
- After an update of `wrangler`, run `npx wrangler types` (D-81).
- After you write or change a file, run `npx prettier --write <file>` (D-83, D-119).

#### The dev server and vite preview

These facts and rules come from fact 18 of `docs/decisions.md` (D-118):

- `vite dev` prints the endpoints of the Local Explorer API.
- If only the npm process stops (`npm run dev`, `npm run preview`, `npx`, or `npm exec`), the Node.js process of Vite and the `workerd` process continue to run.
- To stop `vite dev` or `vite preview`, send SIGTERM to the process group, or to the Node.js process of Vite. For the process group, use `kill -TERM -<pgid>`.
- After a SIGKILL to the Node.js process of Vite, also stop the `workerd` process.

## Jobs of the libraries

Each library has one job (D-20):

| Library | Job |
| --- | --- |
| itty-router | Finds the route for a request: an API route under `/api`, or a web route. |
| zod | Validates the input of a route (D-30). |
| Zeg | Dispatches each write as a command and each read as a query. |
| durable-events | Keeps the events of the aggregates, and delivers new events to the consumers. |
| durable-migrations | Runs the migrations of each read-model class (D-63). |

The flow of a write and a read in the example (D-27):

```text
POST /api/users
  -> itty-router: router.js -> API router -> registerUserController
  -> zod validates the body
  -> ulid() makes the ULID of the new user (D-34)
  -> command(new RegisterUser({ userUlid, email }))
  -> Zeg middleware: logDispatch, background, traceDispatch
  -> RegisterUserHandler: UserAggregateRoot.start(userUlid), then register(email), then save()
       -> EventStore (Durable Object of durable-events) stores UserRegistered
       -> the consumers run in the same request:
            projections/UsersProjection   -> UsersReadModel (Durable Object with durable-migrations)
            reactors/WelcomeEmailReactor  -> command(new SendWelcomeEmail({ ... }))
  -> 201 { "ulid": "..." }

GET /api/users/:ulid
  -> itty-router: router.js -> API router -> getUserController
  -> query(new GetUser({ userUlid })) -> GetUserHandler -> UsersReadModel.getUser()
  -> 200 { "ulid": "...", "email": "..." }
```

Usually, the consumers run after `save()`, in the same request. After a consumer error, the next `save()` of the aggregate or the cron trigger delivers the events again. Thus, after a response with a 2xx status, a read model can still contain the old data (D-24).

## Checklist

Obey each line of this checklist in each change. The [Recipes](#recipes) apply these rules.

#### Worker entry

- Keep this order in the Worker entry: `Zeg()`, `setupDurableEvents()`, the class exports, and the default export (D-126).
- Give `Zeg()` the glob output without the option `import`: `import.meta.glob('./commands/*.js', { eager: true })` (fact 3).
- Give `setupDurableEvents()` the default exports: `import.meta.glob('./events/*.js', { eager: true, import: 'default' })` (fact 3).
- In `src/`, call `Zeg()` and `setupDurableEvents()` only in the Worker entry (D-120, D-126).
- In `fetch()`, give only the request to the main router of `src/http/router.js` (D-26, D-40).
- Export each Durable Object class by name from the Worker entry (D-61).
- For each Durable Object class, add an entry to `exports` and to `durable_objects.bindings` of `wrangler.jsonc` (D-61).
- Do not add the field `migrations` to `wrangler.jsonc`. The kit declares the Durable Object classes with `exports` (D-61).
- If the project has consumers, keep the cron trigger and `scheduled()` (D-79). If the project has consumers and `src/index.js` has no `scheduled()`, do step 10 of [Add a consumer](#add-a-consumer).
- If the project has no consumers, remove the cron trigger and `scheduled()`. Without consumers, `redeliver()` throws a `USAGE` error (D-79).

#### Folders and globs

- Keep one folder for each kind of file. `src/http/` and `src/consumers/` have one subfolder for each kind (D-120).
- The glob folders are `src/commands/`, `src/queries/`, `src/events/`, `src/consumers/projections/`, and `src/consumers/reactors/` (D-123).
- Use a glob only for the top level of its glob folder (`*.js`). Do not put a file in a subfolder of a glob folder (D-123).
- Keep the two patterns of the consumer glob in the Worker entry: `./consumers/projections/*.js` and `./consumers/reactors/*.js` (D-123).
- Keep the patterns of `import.meta.glob` relative. Keep the keys of a hand-written glob output relative (D-89, D-123).
- Put each projection in `src/consumers/projections/` and each reactor in `src/consumers/reactors/` (D-124). Do not put a file directly in `src/consumers/`. No glob reads it (D-123).
- Put only pairs in `src/commands/` and `src/queries/`: `X.js` and `XHandler.js` (D-121).
- Put the helpers in `src/lib/`. The kit has only the HTML helpers in `src/lib/html.js` (D-121, D-128).
- The kit has no helpers for the controllers, no shared zod schemas, and no helper file for the errors or for the log lines (D-121).
- Put the Zeg middleware functions in `src/middleware/` (D-70).
- If the project keeps no pair in `src/commands/` or `src/queries/`, remove the option of that kind from `Zeg()` (D-122). Zeg stops the Worker for a glob output with no files.
- When the project gets the first pair of a kind, add the option of that kind to `Zeg()` again (D-122).
- Import a file of another folder with its import alias, for example `import UserRegistered from '#/events/UserRegistered.js';`. Use `./` only for a file in the same folder (D-127).
- Obey this alias rule in the source files and in the test files. Also obey it for a file in a subfolder: `src/index.js` imports `#/http/router.js` (D-127).
- Obey the same alias rule in a JSDoc type and in a dynamic `import()`. ESLint does not examine them (D-127).
- Keep the one entry of the field `imports` of `package.json`: `"#/*": "./src/*"`. A new folder in `src/` needs no new entry (D-127).
- Keep a test helper in the folder of its test. If a test helper is necessary for more than one test folder, add an alias for `test/` to `imports` (D-127).
- Write the imports in this order: the packages, the import aliases, and the files of the same folder. Put the import aliases in alphabetical order (D-127). The modules `cloudflare:workers` and `cloudflare:test` are in the group of the packages.

#### Routes

- Put only the routers, the routes, the controllers, the problem responses, and the error pages in `src/http/` (D-121).
- Do not add a route to `src/http/router.js`. This file contains only the configuration of the routers (D-40).
- Add each API route to `apiRoutes()` in `src/http/routes/api.js`. Add each web route to `webRoutes()` in `src/http/routes/web.js` (D-40, D-47).
- In `apiRoutes()`, write the path without `/api`, for example `router.post('/users', registerUserController)`. The API router has the base path `/api` (D-40).
- Put each API controller in `src/http/controllers/api/`. Put each web controller in `src/http/controllers/web/` (D-47).
- Put the controllers of one aggregate type and one kind in one file, for example `src/http/controllers/api/users.js` and `src/http/controllers/web/users.js` (D-47).
- Name a controller with the name of its message in lower camel case and `Controller`, for example `registerUserController` (D-47, D-50). Use this rule for the API controllers and for the web controllers. The folder shows the kind (D-47).
- If two routes of one list can match the same path, register the route with the fixed path first. itty-router calls the first route that matches (D-47).
- Do not give a web route the path of a file in `public/`, for example `/`. A file in `public/` comes before the Worker (D-45, D-78).
- Put only ULIDs in a path. Put each other value in the query string or in the body (D-35). Validate this value with zod (D-30).
- For a lookup by a field, use a list route with the field in the query string (D-35, D-46). An example is `GET /api/users?email=...` in step 3 of [Add a route](#add-a-route).
- If two list queries use one path, select the query in the controller from the validated query string (D-46). See [Add a route](#add-a-route).
- In each controller, do these steps in this order (D-48):
  1. If the path has a ULID, use `request.params.ulid`. Do not validate it in the controller (D-35). The path has no other values.
  2. If the route has a body, validate it with an inline `z.object()`: `z.object({ ... }).parse(await request.json().catch(() => null))` (D-30, D-37). If the route has a query string, validate it with an inline `z.object()` and `.parse(request.query)` (D-30).
  3. Make the message with `new`. Put all request data that the handler needs into the message (D-26, D-33). Write `request.params.ulid` inline in the message, with no local constant (D-48).
  4. For a write, call `command()`. For a read, call `query()`. Do not catch an error in the controller. The option `catch` of the router changes each error into a response (D-40, D-48).
  5. Return the response. An API controller returns JSON. A web controller makes the body of the page with the tag `html`, and returns the page with `htmlPage()` of `src/lib/html.js` (D-48, D-128).
- Always write `.catch(() => null)` after `request.json()`. Without it, a body that is not JSON gets status 500. The ESLint rule `no-restricted-syntax` finds `request.json()` and `req.json()` without `.catch()` (D-37, D-84). For a parameter with another name, only a route test with a body that is not JSON finds this mistake.
- A different rule applies if the handler of a route does not load the aggregate of the path ULID and does not read its row. In the controller of such a route, call `isUlid()` of durable-events. If the value is not a ULID, throw an Error with the code `NOT_FOUND` (D-35). The kit has no such route.
- Do not load an aggregate in a controller (D-21).
- Do not read a read model in a controller (D-21).
- For a write route that makes no new aggregate, return status 204 without a body (D-49). These routes are a `PUT` route, a `POST` route for an action, and a `DELETE` route.
- After a `ConsumerError` of a command, the router returns status 202 with the body `{ ulid }` (D-44). Do not catch a `ConsumerError` in a controller of a route for end users.
- The body of the 202 response is always `{ ulid }`. If the 201 body of a create route has more fields, the 202 body does not have these fields (D-44).
- If you put an admin call into a controller, catch the `ConsumerError` in this controller. Then return your own response. The section "Admin calls" of `README.md` gives this rule (D-44).
- Give each controller its own zod schema for the body and for the query string. Write the `z.object()` inline, in the controller function. In the `z.object()`, use the zod functions directly, for example `z.email()`. The kit has no shared zod schemas (D-30).
- For a create route, make the ULID of the new aggregate in the controller with `ulid()` of durable-events. Do not get the ULID from the body (D-34).
- For a create route, return status 201 and the ULID (D-34).
- The kit has no protection against a repeated create request. A repeated request makes a second aggregate. If a project needs this protection, ask the person (D-36).
- Validate a ULID in a body or in a query string with `z.ulid().uppercase()`. A ULID that is not valid then gets status 400 (D-35).
- Always add `.uppercase()` directly after `z.ulid()`. `z.ulid()` also accepts small letters. The ESLint rule `no-restricted-syntax` finds `z.ulid()` without `.uppercase()` directly after it (D-35, D-84).

#### HTML pages

The web controllers and the router make each HTML page with the tag `html` and with `htmlPage()` of `src/lib/html.js` (D-48, D-128). Obey these rules for each HTML page:

- Put a value in an attribute only inside quotes (D-128).
- Do not put a value of an end user into a `script` element, a `style` element, or a comment. Do not use such a value as a tag name or as an attribute name (D-128).
- Use `raw()` only for HTML that the code makes. Never give a value of an end user to `raw()` (D-128).
- Use `html` only as the tag of a template literal. Do not call it as a function (D-128).
- Validate a URL value with zod. The tag `html` does not examine the scheme of a URL, for example `javascript:` (D-128).
- Put CSS and scripts in files in `public/`. If a project needs more sources, change the constant of the headers in `src/lib/html.js` (D-128).

The tag `html` escapes each value of a template. It does not escape the result of a second `html` template or of `raw()`. It joins the items of an array. It gives no text for the values `null`, `undefined`, and `false`. If the body of a page is a plain string, `htmlPage()` escapes it. Thus a template without the tag shows its markup as text (D-128).

`htmlPage()` sets two headers on each HTML page and each error page: `content-security-policy` and `x-content-type-options`. The policy blocks each inline `script` element, each `style` element, each `style` attribute, and each file from another origin. The JSON responses and the static assets do not get these two headers. The kit has no file `public/_headers` (D-78, D-128).

#### Errors and log lines

- If a command or a query does not find its aggregate or row, throw an Error with the code `NOT_FOUND`. An example is `throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });` (D-41).
- If a rule of the domain does not permit a command, throw an Error with the code `DOMAIN_RULE` (D-41).
- Give an error code of the kit only to an error with a text that an end user can read. The response shows this text in `detail` (D-41, D-43).
- Write each error code exactly. An error with a wrong error code, for example `NOT_FUOND`, gets status 500 (D-41). The ESLint rule `no-restricted-syntax` finds a wrong error code in the form `Object.assign(new Error('...'), { code: '...' })`. It does not find an error code in a variable (D-84).
- In a controller or a handler, throw the error. `toProblem()` in the option `catch` of the API router changes each error into a problem response. `toErrorPage()` in the option `catch` of the web router changes each error into an error page (D-40, D-42).
- A `ConsumerError` is the exception. `toProblem()` returns status 202 with the body `{ ulid }`, and `toErrorPage()` returns an HTML page with status 202 (D-44).
- If you add an error code, add a case for it to the `switch` of `describeError()` in `src/http/router.js` (D-43). If `TITLES` in the same file has no entry for its status, add the status and its HTTP status text. Then the problem response and the error page get the status.
- If you add an error code, add it to D-41 and to the table of D-43 in `docs/decisions.md` (D-41, D-43).
- If you add an error code, add it to the table of the section "Status of each error" of `README.md` (D-110).
- If you add an error code, add its test to `test/http/router.test.js` (D-86).
- If you add an error code, add it to the list of error codes in the third selector of the ESLint rule `no-restricted-syntax` in `eslint.config.js` (D-41, D-84). Else ESLint refuses the error code.
- Do not add a branch for `SyntaxError` to `describeError()` (D-37).
- For status 500, do not put the text of the error into `detail` (D-43).
- In a request, write an error to the log only in `toProblem()` or in `toErrorPage()` (D-72). Do not write an error to the log in a controller.
- Also write an error to the log in the `background` middleware and in the reactor of [Add a consumer](#add-a-consumer) (D-72).
- Write each log line as one JSON object with `console.log()`, `console.warn()`, or `console.error()` (D-77).
- Give each log line the field `message`, as the log lines of the kit do (D-77).
- If a log line contains the full error, write this expression: `JSON.parse(JSON.stringify(error ?? null, ['name', 'message', 'code', 'stack', 'cause']))` (D-72). Do not add a helper file for it.
- This expression throws an error in some cases, for example for a circular `cause`. The kit accepts this limit. Do not add a `try` block for it (D-72).
- `logDispatch` writes only the name and the code of the error (D-72). For an Error with an error code of the kit, the name is `Error`. Thus the code identifies the error.
- For a `ConsumerError`, write `error.toJSON()`. It has no payloads (D-44).

#### Authentication

- The kit has no authentication of end users (D-05). If a project adds authentication, put it into the controller (D-114).
- In the controller, before you make the message, make sure that the request is authenticated (D-114).
- Then put the ID of the end user into the message (D-114). A handler gets no request (D-26).

#### zod and itty-router

- Import zod only with the classic API: `import { z } from 'zod'` (D-32).
- Validate input only in the controllers. Messages and events have no zod schema (D-30, D-51).
- Do not validate a ULID in a path with zod. A `ZodError` gets status 400, but a path ULID that is not valid gets status 404 (D-35).
- For a write, `load()` throws an error with the code `INVALID_ULID` for such a path ULID. For a read, the query handler finds no row (D-35, D-43).
- Use the export `Router` of itty-router 5. Keep the base path `/api` of the API router (D-40).
- Keep the main router. It sends each request under `/api` to the API router, and each other request to the web router (D-40).
- Keep the options `catch` and `finally` of the API router and of the web router. `Router` has no default 404 (D-40).

#### Commands and queries

- Name a command with an imperative verb and a noun, for example `RegisterUser` (D-50).
- Name a query with `Get` or `List` and a noun, for example `GetUser` (D-50).
- For a lookup by a field, name the query with `List`, the noun, `By`, and the field, for example `ListUsersByEmail`. It is a list query (D-46, D-50).
- If a lookup by a field finds no row, return an empty list. The response then gets status 200 (D-46).
- Make a message class the default export of its file (D-39).
- Give a message class one constructor parameter: an object with named fields (D-33).
- Give the constructor of a message class a JSDoc `@param` with the type of each field (D-39).
- Make a handler class the default export of its file (D-39).
- Give the parameter `message` of `handle(message)` the JSDoc type of its message class (D-39). The message file is in the same folder. Thus the type uses `./`, for example `import('./GetUser.js').default` (D-127).
- In a handler, import `env` from `'cloudflare:workers'` for the bindings (D-26).
- Do not call `command()` or `query()` in a handler (D-25).
- In a command handler, load or start one aggregate. Call one method of the aggregate. Then call `save()` in a separate statement, for example `await user.save();` (D-22, D-52).
- For `forget()`, see [Erase personal data](#erase-personal-data) (D-22).
- Return nothing from a command handler (D-29).
- To change a second aggregate, let a reactor dispatch a second command (D-22, D-24).
- For an outside effect, write a command handler that uses no aggregate, as `SendWelcomeEmailHandler` does (D-22, D-58).
- In the log line of an outside effect, give the ULID and the idempotency key. Do not give the email address (D-28).
- If a handler for an outside effect calls a service, give the idempotency key to the service (D-28).
- In a query handler, read only read models (D-23).
- Return only plain JSON values from a query handler (D-65).
- If a query handler for one row finds no row, throw an Error with the code `NOT_FOUND` (D-41).
- For a list query, return the rows in ULID order, with `limit` (20 by default, 100 at most), `after`, and `next` (D-46).
- For a list query, validate `limit` and `after` in the controller. Also give the default of `limit` in the controller. The handler and the RPC method use the values of the message (D-30, D-46).
- If the loss of the work after an error is not acceptable, do not use a background command (D-71).

#### Aggregates

- Name an aggregate class with a noun and `AggregateRoot`, for example `UserAggregateRoot` (D-50).
- Make the class extend `AggregateRoot` (D-125).
- Make the class the default export of its file in `src/aggregates/` (D-125).
- Make each aggregate method return nothing. The command handler calls `save()` in a separate statement (D-22, D-52).
- In an aggregate method, first make sure that the rules of the domain permit the change (D-52).
- If a method needs a stored aggregate and `version` is 0, throw an Error with the code `NOT_FOUND` (D-41, D-52). The getter `version` of `AggregateRoot` is 0 if the event store has no events for the ULID.
- If a state of the aggregate forbids the method, throw an Error with the code `DOMAIN_RULE` (D-41, D-52).
- If the method makes no change, return at once with `return;`. Record nothing (D-52).
- Then call `recordThat()` (D-52).
- Change the state only in `applyEvents()`. Keep `applyEvents()` synchronous (D-125).
- In `applyEvents()`, use `switch (true)` with `instanceof` cases (D-80, D-125).
- Do not use these names for a field of an aggregate: `ulid`, `version`, `unsavedEvents`, `recordThat`, `save`, and `withMetadata` (D-125).
- To rename an aggregate class, add the old name to `static formerNames`. The class name is stored data (D-50).

#### Events

- Name an event with a noun and the past tense, for example `UserRegistered` (D-50).
- Put each event class in its own file in `src/events/` (D-120).
- Make the class the default export of its file (D-120).
- Give the class the name of the file (D-120).
- If the event has fields, give the class one constructor parameter: an object with named fields (D-38).
- If the event has no fields, give the class no constructor, for example `export default class UserDeactivated {}` (D-38).
- Use only JSON values in the fields of an event (D-51).
- Do not use the names `meta` and `constructor` for a field of an event (D-51).
- Do not put a check or a default value into the constructor of an event. durable-events does not run the constructor of a stored event (D-51).
- Do not give an event class a zod schema (D-51).
- To rename an event class or to change its fields, do the recipe [Change an event](#change-an-event) (D-50, D-73).

#### Consumers

- Name a projection with a noun and `Projection`, for example `UsersProjection.js`. Put the file in `src/consumers/projections/` (D-50, D-124).
- Name a reactor with a noun and `Reactor`, for example `WelcomeEmailReactor.js`. Put the file in `src/consumers/reactors/` (D-50, D-124).
- Do not put a number in the file name of a consumer. The folder of a consumer sets its order (D-50, D-124).
- Do not make a consumer depend on another consumer in the same folder (D-124).
- In a projection, write only the read model of the projection (D-124).
- In a reactor, use only the event. Do not read a read model (D-124).
- Make the class extend `EventConsumer` (D-80).
- Make the class the default export of its file (D-80).
- Give the parameter `event` of `handle(event)` the JSDoc type `import('durable-events').Recorded` (D-80).
- In a projection, write each row with a version guard (D-56).
- In a reactor, set `static replay = false` (D-57).
- In a reactor, give `event.meta.eventUlid` as the idempotency key (D-57).
- In a consumer, wait for each command that the consumer dispatches (D-59).
- Never dispatch a background command in a consumer (D-59, D-71).
- If a follow-up command saves a new aggregate, obey the recipe [Add a consumer](#add-a-consumer) (D-59).
- Give a method `forget()` to each consumer that keeps data of an aggregate type that the project erases with `forget()` (D-73). See [Erase personal data](#erase-personal-data).

The durable-events README puts numbers in the file names of the consumers. The kit does not use these numbers (D-124). The reason:

- durable-events sorts the paths of the consumer glob by character code. The path `./consumers/projections/` comes before the path `./consumers/reactors/`. Thus each projection runs before each reactor.
- In one folder, the consumers run in the order of their file names. A projection writes only its own read model, and a reactor uses only the event. Thus a consumer does not need another consumer of the same folder before it.

#### Read-model classes and migrations

- Name a read-model class with a plural noun and `ReadModel`, for example `UsersReadModel` (D-50).
- Make the class extend `DurableObject` (D-60).
- Make the class a named export (D-61).
- Export the class again from the Worker entry (D-61).
- In the constructor, call `runMigrations()` inside `ctx.blockConcurrencyWhile()` (D-63).
- Do not catch an error from `runMigrations()` (D-63).
- Return only plain JSON values from each RPC method (D-65).
- Give each RPC method a JSDoc `@param` and a JSDoc `@returns`. If the method returns nothing, write `@returns {void}` (D-66).
- Give the rows of `sql.exec()` a type with a JSDoc `@type` cast (D-66).
- Get a new stub for each call, for example `env.USERS_READ_MODEL.getByName('global')` (D-62).
- Write the migrations as one object literal in the call of `runMigrations()`, in the constructor (D-64). Do not make a migrations file.
- Give each migration a descriptive snake_case name, for example `create_users` (D-64).
- In the read-model test, keep the constant `migrationNames` with the name of each migration, in order. When you add a migration, add its name at the end (D-86).
- Obey all rules of the section [durable-migrations](#durable-migrations) (D-64).
- If a read model needs a new state of an aggregate, do the recipe [Add a column for a new state](#add-a-column-for-a-new-state) (D-56, D-64).
- If a read model gives the `ETag`, write the version of each event of the aggregate into it (D-73).
- If an event changes no column of such a read model, write only its version, with the version guard (D-56, D-73).

#### Middleware

- Keep this order of the middleware functions in `Zeg()`: `logDispatch`, `background`, `traceDispatch` (D-70).
- If a test calls `Zeg()` and needs the middleware functions, give the three functions again (D-89).

#### Static assets

- If you add, change, or remove a route, change the API table in `public/index.html` (D-78).
- If you add, change, or remove a route, change the section API of `README.md` (D-110).
- Obey these two rules for an API route and for a web route (D-45, D-78, D-110).
- If a route changes the body of a response that exists, change the column Success of that route (D-78, D-110). This column is in `public/index.html` and in the section API of `README.md`.
- If a change makes a request or a response in `README.md` false, change it. Examples are in the sections Quick start and Architecture (D-110, D-116).

#### Tests

- Put the tests in `test/`, with the same folders as `src/` (D-85).
- Give a test file the name of its source file and the extension `.test.js` (D-88).
- Write the tests of each layer as this table shows (D-86):

  | Layer | File | Method |
  | --- | --- | --- |
  | Aggregate | `test/aggregates/<Aggregate>.test.js` | `fromHistory()`, then a method, then `unsavedEvents` or the code of the error |
  | Consumer | `test/consumers/projections/<Name>.test.js` or `test/consumers/reactors/<Name>.test.js` | `testEvent()`, then `handle()` |
  | Read-model class | `test/read-models/<Class>.test.js` | A new instance for each test. The names in `_migrations` agree with the constant `migrationNames` of the test file. Each RPC method has a test. |
  | Route | `test/http/controllers/api/<file>.test.js` or `test/http/controllers/web/<file>.test.js` | `exports.default.fetch()` from `'cloudflare:workers'` |
  | Problem response | `test/http/router.test.js` | `toProblem()` with a fake error, then the status, the `code`, and the members of the problem response. For a `ConsumerError`: status 202 and the body `{ ulid }`. |
  | Error page | `test/http/router.test.js` | `toErrorPage()` with a fake error, then the status, the content type, the two headers of `htmlPage()`, and the text of the page. For a `ConsumerError`: the page with status 202. |
  | Cron | `test/index.test.js` | `exports.default.scheduled()` from `'cloudflare:workers'` |

- If the project has no cron trigger, remove the cron test (D-79).
- In a route test, do a test of the success. If the route has a body or a query string, do a test of the status 400 (D-86).
- If the route has a path ULID, do a test of the status 404 for an unknown aggregate (D-86). Also do a test of the status 404 for a path ULID that is not valid (D-35).
- If the route has a path ULID and a body, send a body that is valid in these two tests. A body that is not valid gets status 400 before the handler loads the aggregate (D-35, D-86).
- In a web route test, examine the two headers of `htmlPage()` on the page and on the error page (D-86, D-128).
- In a test of an HTML page, do not compare markup across two lines (D-128).
- For a new aggregate, start the aggregate test with `fromHistory()` and no events, not with `start()` (D-86).
- In an aggregate test, compare the code of an error: `toThrow(expect.objectContaining({ code: 'NOT_FOUND' }))` (D-86).
- In a read-model test, get a new instance for each test with `getByName(ulid())` (D-86).
- In a read-model test, compare the names in `_migrations` with the constant `migrationNames` (D-86).
- If a test writes to the instance `'global'`, use keys that only this test uses, for example new ULIDs. All tests of one file share the storage (D-89).
- For each error of the table of D-43, keep a test in `test/http/router.test.js` (D-86).
- If a test file calls `Zeg()`, put the tests that use the real handlers before this call (D-89).
- Do not use `vi.resetModules()` (D-89).
- If TypeScript refuses a JSDoc cast, cast first to `unknown`, as the cron test does (D-86).
- Keep at least one test file (D-85). Without a test file, `vitest run` exits with code 1, and the check script fails.
- Use `@cloudflare/vitest-plugin`. Do not use `@cloudflare/vitest-pool-workers` (D-16, D-85).

`test/setup.js` imports `'cloudflare:test'`. Thus the Worker entry runs before the tests of each file, and it calls `Zeg()` and `setupDurableEvents()` (D-88). Each test file gets its own module state and its own storage (D-89).

#### Types, lint, and format

- Write JSDoc types. `jsconfig.json` sets `checkJs` to `true` and `strict` to `false` (D-80).
- Do not edit `worker-configuration.d.ts` by hand. Run `npx wrangler types` (D-81).
- Put braces around the body of each `if`, `else`, `for`, `while`, and `do` statement. The ESLint rule `curly` is `all` (D-83).
- Keep the ESLint rule `sort-keys` off (D-83).
- Correct each ESLint warning. One warning makes the check script fail (D-84).
- ESLint forbids an import that starts with `../` and an import of the form `./folder/file.js` (D-84, D-127). Use the import alias.
- The ESLint rule `no-restricted-syntax` finds six mistakes: `request.json()` without `.catch()`, `z.ulid()` without `.uppercase()`, a wrong error code, a subclass of `EventStore`, `vi.resetModules()`, and a call of `html()` as a function (D-84). Each selector finds only the usual form of its mistake.
- Use the Prettier layout of `.prettierrc.json`: a line width of 100, single quotes, and trailing commas (D-83).
- Accept the layout that Prettier gives to a template with the tag `html` (D-128).
- Write the code comments and the documents in ASD-STE100 Simplified Technical English (D-117).
- In a code comment, give the D-ID of the rule that the code obeys (D-117).

#### Deploys

- Do not deploy the Worker. The deploy is a task for people (D-04, D-91).
- If you do not know if the project is in production, ask the person (D-91).
- If the project is in production and a change needs two deploys, make two changes. Tell the person to deploy the first change before the second change (D-91).
- If a change needs `replay()`, tell the person to run it (D-73, D-91).
- If the project is in production, put the projection case in the change that records the new event. An earlier change is also correct (D-91).
- If old events must fill a new column of a read model, tell the person about a limit of `replay()`. `replay()` cannot fill a row that has a higher version than the event (D-56). Ask the person what to do (D-91).

#### Dependencies

- Give each dependency an exact version, without `^` or `~` (D-12).
- Get the three libraries only as git dependencies with a full commit SHA (D-10).
- To update a dependency, obey the steps in `README.md`, section "Update a dependency" (D-17).
- Change `package-lock.json` only with npm 10, for example `npx npm@10 install`. Then `npm ci` works with npm 10 and with npm 11 (D-12).

## Recipes

Each recipe gives the steps and the code for one task (D-112). The code obeys the [Checklist](#checklist). For a new file, a recipe gives the full file. For a changed file, it gives each new or changed part and its place in the file.

The recipes use one example. Each user gets a name, and each new user gets a workspace. A project uses its own names.

To apply all recipes of the example, use this order. Then the check script passes after the last recipe:

1. [Add an event](#add-an-event)
2. [Add a command](#add-a-command)
3. [Add a consumer](#add-a-consumer)
4. [Add a read-model class](#add-a-read-model-class)
5. [Add a query](#add-a-query)
6. [Add a migration](#add-a-migration), with the example [Add a column for a new state](#add-a-column-for-a-new-state)
7. [Add a route](#add-a-route)
8. [Change an event](#change-an-event)
9. [Erase personal data](#erase-personal-data)
10. [Guard against lost updates](#guard-against-lost-updates)

The order is fixed. Each recipe needs the result of the recipes before it in the list. In this order, do not do these steps:

- In [Add an event](#add-an-event), do not do the step for the projection. [Add a column for a new state](#add-a-column-for-a-new-state) at position 6 adds the case to the projection.
- In [Add a command](#add-a-command) and in [Add a query](#add-a-query), do not do the step for the route. [Add a route](#add-a-route) at position 7 adds the two routes.
- In [Add a route](#add-a-route), do not do step 3. The example of this order has no lookup by email address.
- Do not do the parts [Create an aggregate](#create-an-aggregate) and [Create an aggregate with a route](#create-an-aggregate-with-a-route). They show code that the kit has already.

If you apply a recipe alone, do all its steps.

### Add a command

A command changes one aggregate (D-22). The example adds the command `ChangeUserName`. The user records the event `UserNameChanged` of the recipe [Add an event](#add-an-event).

1. If the aggregate has no event for the change, first do the recipe [Add an event](#add-an-event).
2. Give the command a name with an imperative verb and a noun (D-50).
3. Make the message class `src/commands/<Name>.js` (D-33, D-39).

   `src/commands/ChangeUserName.js`:

   ```js
   // The command to change the name of a user. The controller validated the name (D-30). The
   // controller did not examine userUlid. load() refuses a value that is not a ULID (D-35).
   export default class ChangeUserName {
     /** @param {{ userUlid: string, name: string }} fields */
     constructor({ userUlid, name }) {
       this.userUlid = userUlid;
       this.name = name;
     }
   }
   ```

4. Make the handler class `src/commands/<Name>Handler.js` in the same folder (D-121). In the handler, load one aggregate. Call one method of the aggregate. Then call `save()` in a separate statement (D-22, D-52).

   `src/commands/ChangeUserNameHandler.js`:

   ```js
   // Loads a user, calls changeName(), and calls save(). The user records UserNameChanged (D-22). The
   // handler returns nothing (D-29).
   import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

   export default class ChangeUserNameHandler {
     /** @param {import('./ChangeUserName.js').default} message */
     async handle({ userUlid, name }) {
       const user = await UserAggregateRoot.load(userUlid);
       user.changeName(name);
       await user.save();
     }
   }
   ```

5. Add the method of the command to the aggregate class. The method returns nothing (D-52). In the method, first make sure that the rules of the domain permit the change (D-52). Obey these rules in this order:
   - If the method needs a stored aggregate and `version` is 0, throw an Error with the code `NOT_FOUND` (D-52).
   - If a state of the aggregate forbids the method, throw an Error with the code `DOMAIN_RULE` (D-41, D-52).
   - If the method makes no change, return at once and record nothing (D-52).
   - Then call `recordThat()`. Return nothing (D-52).

   `src/aggregates/UserAggregateRoot.js`, with the parts of [Add an event](#add-an-event) and the new method `changeName()`:

   ```js
   // The example aggregate: one user. Each method returns nothing. The command handler calls save()
   // after the method (D-52).
   import { AggregateRoot } from 'durable-events';
   import UserEmailChanged from '#/events/UserEmailChanged.js';
   import UserNameChanged from '#/events/UserNameChanged.js';
   import UserRegistered from '#/events/UserRegistered.js';

   export default class UserAggregateRoot extends AggregateRoot {
     email = null;
     name = null;

     register(email) {
       // The create flow uses start(). Thus the create flow does not get this error. A call of
       // register() on a registered user gets this error (D-52).
       if (this.email !== null) {
         throw Object.assign(new Error('The user exists already.'), { code: 'DOMAIN_RULE' });
       }
       this.recordThat(new UserRegistered({ email }));
     }

     changeEmail(email) {
       // The getter `version` of AggregateRoot is 0 if the event store has no events for this ULID.
       if (this.version === 0) {
         throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });
       }
       // The same email address: the method records nothing. Then save() stores no event, and the
       // consumers do not run (D-52).
       if (email === this.email) {
         return;
       }
       this.recordThat(new UserEmailChanged({ email }));
     }

     changeName(name) {
       // The getter `version` of AggregateRoot is 0 if the event store has no events for this ULID.
       if (this.version === 0) {
         throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });
       }
       // The same name: the method records nothing. Then save() stores no event (D-52).
       if (name === this.name) {
         return;
       }
       this.recordThat(new UserNameChanged({ name }));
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
         case event instanceof UserNameChanged:
           this.name = event.name;
           break;
       }
     }
   }
   ```

6. In the aggregate test, add one test for each result of the method (D-86). Start each test with `fromHistory()`.

   `test/aggregates/UserAggregateRoot.test.js`, at the end of `describe()`:

   ```js
   it('records UserNameChanged for a new name', () => {
     const user = UserAggregateRoot.fromHistory(ulid(), [
       new UserRegistered({ email: 'a@example.com' }),
     ]);

     user.changeName('Ada');

     expect(user.unsavedEvents).toHaveLength(1);
     expect(user.unsavedEvents[0]).toBeInstanceOf(UserNameChanged);
     expect(user.name).toBe('Ada');
   });

   it('records nothing for the same name', () => {
     const user = UserAggregateRoot.fromHistory(ulid(), [
       new UserRegistered({ email: 'a@example.com' }),
       new UserNameChanged({ name: 'Ada' }),
     ]);

     user.changeName('Ada');

     expect(user.unsavedEvents).toEqual([]);
   });

   it('refuses to change the name of an unknown user', () => {
     const user = UserAggregateRoot.fromHistory(ulid(), []);

     expect(() => user.changeName('Ada')).toThrow(expect.objectContaining({ code: 'NOT_FOUND' }));
   });
   ```

7. If an end user sends the command, do the recipe [Add a route](#add-a-route).
8. Run `npx prettier --write` for each new or changed file (D-83, D-119).
9. Run `npm run check`.

For an outside effect, for example an email, write a command handler that uses no aggregate (D-22). `SendWelcomeEmailHandler` is the example (D-58). Its log line has the ULID and the idempotency key, but not the email address (D-28).

#### Create an aggregate

The handler of a command that makes a new aggregate calls `start()`, not `load()` (D-22). The controller makes the ULID of the new aggregate (D-34). The kit has no protection against a repeated create request. A repeated create request makes a second aggregate with a new ULID (D-36). The kit code of the user is the example: `RegisterUser`, `RegisterUserHandler`, and the method `register()`. The code of this part is a copy of this kit code. Thus the code stays in this file after [Remove the example](#remove-the-example) (D-112).

1. Make the message class. Give it the ULID of the new aggregate and the data of the aggregate (D-33, D-34).

   `src/commands/RegisterUser.js`:

   ```js
   // The command to register a new user. The controller validated the fields (D-30).
   export default class RegisterUser {
     /** @param {{ userUlid: string, email: string }} fields */
     constructor({ userUlid, email }) {
       this.userUlid = userUlid;
       this.email = email;
     }
   }
   ```

2. Make the handler class. Call `start()`. Then call the method of the aggregate. Then call `save()` in a separate statement (D-22, D-52).

   `src/commands/RegisterUserHandler.js`:

   ```js
   // Starts a user, calls register(), and calls save(). The user records UserRegistered (D-22). The
   // controller makes a new ULID for each request (D-34, D-36). The handler returns nothing (D-29).
   import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

   export default class RegisterUserHandler {
     /** @param {import('./RegisterUser.js').default} message */
     async handle({ userUlid, email }) {
       const user = UserAggregateRoot.start(userUlid);
       user.register(email);
       await user.save();
     }
   }
   ```

3. Do not add retry code to the handler. The handler only calls `start()`, the method of the aggregate, and `save()` (D-36).
4. If the project must not make a second aggregate for a repeated create request, ask the person (D-36). The durable-events README gives a pattern for this case in the section "A create request that comes again". ([README][de-create], [GitHub][de-create-gh])
5. In the aggregate method, throw an Error with the code `DOMAIN_RULE` for a second call on a stored aggregate (D-41, D-52). The method `register()` in step 5 of [Add a command](#add-a-command) is the example.
6. In the aggregate test, add a test for a new aggregate and a test for a second call (D-86).

   `test/aggregates/UserAggregateRoot.test.js`, in `describe()`:

   ```js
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

     expect(() => user.register('b@example.com')).toThrow(
       expect.objectContaining({ code: 'DOMAIN_RULE' }),
     );
   });
   ```

7. To add the create route, do the part [Create an aggregate with a route](#create-an-aggregate-with-a-route). Its controller makes the ULID of the new aggregate (D-34). Its route tests send the create request through the Worker (D-86).

### Add a query

A query reads one read model and returns plain JSON values (D-23). The example adds the query `GetWorkspace`. It reads `WorkspacesReadModel` of the recipe [Add a read-model class](#add-a-read-model-class).

1. If no read model has the data, first do the recipe [Add a read-model class](#add-a-read-model-class).
2. Give the query a name with `Get` or `List` and a noun (D-50).
3. For a lookup by a field, name the query with `List`, the noun, `By`, and the field, for example `ListUsersByEmail`. It is a list query (D-46, D-50). If no row matches, it returns an empty list, for example `{ users: [], next: null }`. The response then gets status 200.
4. Make the message class `src/queries/<Name>.js` (D-33, D-39).

   `src/queries/GetWorkspace.js`:

   ```js
   // The query to get the workspace of a user. GetWorkspaceHandler reads it from WorkspacesReadModel
   // (D-23).
   export default class GetWorkspace {
     /** @param {{ ownerUlid: string }} fields */
     constructor({ ownerUlid }) {
       this.ownerUlid = ownerUlid;
     }
   }
   ```

5. Make the handler class `src/queries/<Name>Handler.js` (D-121). Get a new stub for the call (D-62). If the query for one row finds no row, throw an Error with the code `NOT_FOUND` (D-41).

   `src/queries/GetWorkspaceHandler.js`:

   ```js
   // Reads the workspace of a user from the read model (D-23).
   import { env } from 'cloudflare:workers';

   export default class GetWorkspaceHandler {
     /** @param {import('./GetWorkspace.js').default} message */
     async handle({ ownerUlid }) {
       const workspace =
         await env.WORKSPACES_READ_MODEL.getByName('global').getWorkspaceOfOwner(ownerUlid);
       // A query for one row throws an Error with the code NOT_FOUND if it finds no row (D-41).
       if (workspace === null) {
         throw Object.assign(new Error('The workspace does not exist.'), { code: 'NOT_FOUND' });
       }
       return workspace;
     }
   }
   ```

6. If the read-model class has no RPC method for the query, add one. `getWorkspaceOfOwner()` is in [Add a read-model class](#add-a-read-model-class).
7. Add a test for the RPC method to the test of the read-model class (D-86).
8. If no route dispatches the query, do the recipe [Add a route](#add-a-route). Its route test sends the query through the Worker (D-86).
9. For a list query, return the rows in ULID order, with `limit`, `after`, and `next` (D-46). `ListUsers` is the example. Step 3 of [Add a route](#add-a-route) gives the full code of the list query `ListUsersByEmail`.
10. Run `npx prettier --write` for each new or changed file (D-83, D-119).
11. Run `npm run check`.

### Add an event

An event records one change of an aggregate. The class name and the fields are stored data (D-50, D-51). The example adds the event `UserNameChanged` to the user.

1. Give the event a name with a noun and the past tense (D-50).
2. Make the file `src/events/<Name>.js`. Give the class the name of the file (D-120). If the event has fields, give the constructor one object parameter (D-38).

   `src/events/UserNameChanged.js`:

   ```js
   // A user changed the name. The class name is stored data. To rename the class, add the old name to
   // `static formerNames` (D-50). The constructor has one parameter: an object with named fields (D-38).
   export default class UserNameChanged {
     /** @param {{ name: string }} fields */
     constructor({ name }) {
       this.name = name;
     }
   }
   ```

3. If the event has no fields, give the class no constructor, for example `export default class UserDeactivated {}` (D-38). Make the event with `new UserDeactivated()`.
4. Use only JSON values in the fields. Do not use the field names `meta` and `constructor` (D-51).
5. Do not put a check or a default value into the constructor. durable-events does not run the constructor of a stored event (D-51).
6. In the aggregate class, import the event. Add a field for the state. Add a case to `applyEvents()` (D-125).

   `src/aggregates/UserAggregateRoot.js`, after the import of `UserEmailChanged`:

   ```js
   import UserNameChanged from '#/events/UserNameChanged.js';
   ```

   After the field `email = null;`:

   ```js
   name = null;
   ```

   In `applyEvents()`, after the `break;` of the case group of `UserRegistered` and `UserEmailChanged`:

   ```js
   case event instanceof UserNameChanged:
     this.name = event.name;
     break;
   ```

7. In the aggregate test, import the event. Add a test that applies the event (D-86).

   `test/aggregates/UserAggregateRoot.test.js`, after the import of `UserEmailChanged`:

   ```js
   import UserNameChanged from '#/events/UserNameChanged.js';
   ```

   At the end of `describe()`:

   ```js
   it('applies UserNameChanged', () => {
     const user = UserAggregateRoot.fromHistory(ulid(), [
       new UserRegistered({ email: 'a@example.com' }),
       new UserNameChanged({ name: 'Ada' }),
     ]);

     expect(user.name).toBe('Ada');
   });
   ```

8. If a projection keeps the data of the event, add a case for the event to the projection (D-56). If the read model has no column for the data, do [Add a column for a new state](#add-a-column-for-a-new-state).
9. If a read model gives the `ETag`, make sure that the projection writes the version of the event. See [Guard against lost updates](#guard-against-lost-updates) (D-73).
10. If the project is in production, make one change with only the new event class. Tell the person to deploy this change before the change that records the event (D-91).
11. Run `npx prettier --write` for each new or changed file (D-83, D-119).
12. Run `npm run check`.

### Add a consumer

A consumer gets the new events of all aggregates. A projection writes a read model, and a reactor dispatches a follow-up command (D-24). The example adds the reactor `WorkspaceReactor`. It opens one workspace for each new user.

The follow-up command saves a new aggregate. Thus the reactor and the handler obey the durable-events pattern "A reactor that makes a new aggregate" (D-59).

1. Give the consumer a name and a folder (D-50, D-124):
   - For a projection, use a noun and `Projection`, for example `WorkspacesProjection.js`. Put the file in `src/consumers/projections/`.
   - For a reactor, use a noun and `Reactor`, for example `WorkspaceReactor.js`. Put the file in `src/consumers/reactors/`.
   - Do not put a number in the file name. The folder sets the order: each projection runs before each reactor (D-124).
   - Do not make the consumer depend on another consumer in the same folder (D-124).
   - Do not put the file directly in `src/consumers/`. The consumer glob of the Worker entry reads only the two folders (D-123).
2. For a projection, do the recipe [Add a read-model class](#add-a-read-model-class) now. That recipe makes the projection `WorkspacesProjection` in `src/consumers/projections/`, and its test. Its test replaces the consumer test of step 8. Do not make the consumer file in this recipe. Then do only steps 9 to 13 of this recipe.
3. For a reactor that makes a new aggregate, add the event and the aggregate class of the new aggregate. `WorkspaceAggregateRoot` is also the example of a first aggregate class.

   `src/events/WorkspaceOpened.js`:

   ```js
   // A workspace opened. The class name is stored data. To rename the class, add the old name to
   // `static formerNames` (D-50). The constructor has one parameter: an object with named fields (D-38).
   export default class WorkspaceOpened {
     /** @param {{ ownerUlid: string }} fields */
     constructor({ ownerUlid }) {
       this.ownerUlid = ownerUlid;
     }
   }
   ```

   `src/aggregates/WorkspaceAggregateRoot.js`:

   ```js
   // A workspace. WorkspaceReactor opens one workspace for each new user (D-59). Each method returns
   // nothing. The command handler calls save() after the method (D-52).
   import { AggregateRoot } from 'durable-events';
   import WorkspaceOpened from '#/events/WorkspaceOpened.js';

   export default class WorkspaceAggregateRoot extends AggregateRoot {
     ownerUlid = null;

     open(ownerUlid) {
       // A second call of open() on the same workspace gets this error (D-41, D-52).
       if (this.ownerUlid !== null) {
         throw Object.assign(new Error('The workspace is open already.'), { code: 'DOMAIN_RULE' });
       }
       this.recordThat(new WorkspaceOpened({ ownerUlid }));
     }

     // This method is the only place that changes the state (D-125).
     /** @param {import('durable-events').Recorded} event */
     applyEvents(event) {
       switch (true) {
         case event instanceof WorkspaceOpened:
           this.ownerUlid = event.ownerUlid;
           break;
       }
     }
   }
   ```

4. Add the pair of the follow-up command. In the handler, use the ULID of the event as the ULID of the new aggregate (D-59).
5. If `save()` in this handler throws a `ConcurrencyError` or an error with the code `AGGREGATE_FORGOTTEN`, return without an error. Then a second delivery of the event changes nothing (D-59).

   `src/commands/OpenWorkspace.js`:

   ```js
   // The command to open the workspace of a new user. WorkspaceReactor dispatches this command
   // (D-59).
   export default class OpenWorkspace {
     /** @param {{ workspaceUlid: string, ownerUlid: string }} fields */
     constructor({ workspaceUlid, ownerUlid }) {
       this.workspaceUlid = workspaceUlid;
       this.ownerUlid = ownerUlid;
     }
   }
   ```

   `src/commands/OpenWorkspaceHandler.js`:

   ```js
   // Starts a workspace, calls open(), and calls save() (D-22). The ULID of the workspace is the ULID
   // of the event of the reactor. Thus a second delivery of the event opens no second workspace
   // (D-59).
   import { ConcurrencyError } from 'durable-events';
   import WorkspaceAggregateRoot from '#/aggregates/WorkspaceAggregateRoot.js';

   export default class OpenWorkspaceHandler {
     /** @param {import('./OpenWorkspace.js').default} message */
     async handle({ workspaceUlid, ownerUlid }) {
       try {
         const workspace = WorkspaceAggregateRoot.start(workspaceUlid);
         workspace.open(ownerUlid);
         await workspace.save();
       } catch (error) {
         // An earlier delivery opened the workspace already, or forget() erased it after that
         // delivery (D-59).
         if (error instanceof ConcurrencyError || error.code === 'AGGREGATE_FORGOTTEN') {
           return;
         }
         throw error;
       }
     }
   }
   ```

6. Make the reactor class `src/consumers/reactors/<Name>.js` (D-50, D-124). Obey these rules for a reactor:
   - Set `static replay = false` (D-57).
   - If the reactor does not use the event, return at once. The reactor gets the events of all aggregates.
   - Use only the event. Do not read a read model (D-124).
   - Wait for the command. Never dispatch a background command (D-59, D-71).
   - Give `event.meta.eventUlid` as the idempotency key, or as the ULID of the new aggregate (D-57, D-59).
   - If the command saves a new aggregate, catch its `ConsumerError`. Write `error.toJSON()` to the log. Then return (D-59, D-72).
   - Use the ULID of an event for one new aggregate only. For a second new aggregate, add a second reactor for an event of the first new aggregate (D-59).

   `src/consumers/reactors/WorkspaceReactor.js`:

   ```js
   // Dispatches OpenWorkspace for each new user. The consumer waits for the command (D-59). The
   // pattern is "A reactor that makes a new aggregate" of the durable-events README (D-59).
   import { command } from '@otar/zeg';
   import { ConsumerError, EventConsumer } from 'durable-events';
   import OpenWorkspace from '#/commands/OpenWorkspace.js';
   import UserRegistered from '#/events/UserRegistered.js';

   export default class WorkspaceReactor extends EventConsumer {
     // This reactor changes state. Thus replay() must not run it for the old users (D-57).
     static replay = false;

     /** @param {import('durable-events').Recorded} event */
     async handle(event) {
       if (!(event instanceof UserRegistered)) {
         return;
       }
       try {
         // One event, one workspace: a second delivery uses the same ULID (D-59).
         await command(
           new OpenWorkspace({
             workspaceUlid: event.meta.eventUlid,
             ownerUlid: event.meta.aggregateUlid,
           }),
         );
       } catch (error) {
         // The workspace is stored, but a consumer of the workspace failed. The next save() of the
         // workspace, or the cron trigger, delivers its events again. Thus the delivery of the user
         // continues. This log line is an exception to the rule of D-72.
         if (error instanceof ConsumerError) {
           console.error({ message: 'consumer failed', error: error.toJSON() });
           return;
         }
         throw error;
       }
     }
   }
   ```

7. Add the aggregate test of the new aggregate (D-86).

   `test/aggregates/WorkspaceAggregateRoot.test.js`:

   ```js
   import { ulid } from 'durable-events';
   import { describe, expect, it } from 'vitest';
   import WorkspaceAggregateRoot from '#/aggregates/WorkspaceAggregateRoot.js';
   import WorkspaceOpened from '#/events/WorkspaceOpened.js';

   describe('WorkspaceAggregateRoot', () => {
     it('records WorkspaceOpened for a new workspace', () => {
       const workspace = WorkspaceAggregateRoot.fromHistory(ulid(), []);
       const ownerUlid = ulid();

       workspace.open(ownerUlid);

       expect(workspace.unsavedEvents).toHaveLength(1);
       expect(workspace.unsavedEvents[0]).toBeInstanceOf(WorkspaceOpened);
       expect(workspace.ownerUlid).toBe(ownerUlid);
     });

     it('refuses to open a workspace two times', () => {
       const workspace = WorkspaceAggregateRoot.fromHistory(ulid(), [
         new WorkspaceOpened({ ownerUlid: ulid() }),
       ]);
       const ownerUlid = ulid();

       expect(() => workspace.open(ownerUlid)).toThrow(
         expect.objectContaining({ code: 'DOMAIN_RULE' }),
       );
     });
   });
   ```

8. Add the consumer test (D-86). Give the same event two times to `handle()`. Put the test with the real handlers before the `Zeg()` call (D-89).

   `test/consumers/reactors/WorkspaceReactor.test.js`:

   ```js
   import { Zeg } from '@otar/zeg';
   import { testEvent } from 'durable-events';
   import { describe, expect, it } from 'vitest';
   import WorkspaceAggregateRoot from '#/aggregates/WorkspaceAggregateRoot.js';
   import OpenWorkspace from '#/commands/OpenWorkspace.js';
   import WorkspaceReactor from '#/consumers/reactors/WorkspaceReactor.js';
   import UserRegistered from '#/events/UserRegistered.js';

   describe('WorkspaceReactor', () => {
     // This test uses the handlers of src/index.js. Thus it comes before the Zeg() call of the next
     // test (D-89).
     it('opens one workspace if the same event comes two times', async () => {
       const event = testEvent(new UserRegistered({ email: 'a@example.com' }));
       const reactor = new WorkspaceReactor();

       await reactor.handle(event);
       await reactor.handle(event);

       const workspace = await WorkspaceAggregateRoot.load(event.meta.eventUlid);
       expect(workspace.version).toBe(1);
       expect(workspace.ownerUlid).toBe(event.meta.aggregateUlid);
     });

     it('dispatches OpenWorkspace with the event ULID as the workspace ULID', async () => {
       // A fake handler puts each message into the array `sent`. This Zeg() call replaces the handlers
       // of src/index.js for the tests of this file (D-89).
       const sent = [];
       Zeg({
         commands: {
           './OpenWorkspace.js': { default: OpenWorkspace },
           './OpenWorkspaceHandler.js': {
             default: class {
               handle(message) {
                 sent.push(message);
               }
             },
           },
         },
       });
       const event = testEvent(new UserRegistered({ email: 'a@example.com' }));

       await new WorkspaceReactor().handle(event);

       expect(sent).toEqual([
         new OpenWorkspace({
           workspaceUlid: event.meta.eventUlid,
           ownerUlid: event.meta.aggregateUlid,
         }),
       ]);
     });
   });
   ```

9. If the consumer keeps data of an aggregate type that the project erases with `forget()`, add the method `forget()`. See [Erase personal data](#erase-personal-data) (D-73).
10. If `src/index.js` has `scheduled()`, do not do this step. Else add the cron trigger and `scheduled()` again (D-79). Also add the text about the cron trigger in `README.md` again (D-110). The code of `wrangler.jsonc`, `src/index.js`, and `README.md` in this step is a copy of the kit code (D-79). Then add a cron test (D-86). This test is not the cron test of the kit. It only calls `scheduled()` and expects no stopped deliveries (D-79).

    `wrangler.jsonc`, before the block `durable_objects`:

    ```jsonc
    // The cron trigger delivers the stopped deliveries again (D-79).
    "triggers": {
      "crons": ["*/5 * * * *"],
    },
    ```

    `src/index.js`, the first comment:

    ```js
    // The Worker entry (D-120). It calls Zeg() and setupDurableEvents(), exports the Durable Object
    // classes, and handles the requests and the cron trigger.
    ```

    The import from `'durable-events'`:

    ```js
    import { ConsumerError, redeliver, setupDurableEvents, stats } from 'durable-events';
    ```

    In the default export, after the method `fetch()`:

    ```js
    // The cron trigger calls this function. It delivers the stopped deliveries again (D-79). If the
    // project has no consumers, remove this function and the cron trigger. Without consumers,
    // redeliver() throws a USAGE error.
    async scheduled() {
      const { errors } = await redeliver({ limit: 50 });
      for (const { aggregateUlid, error } of errors) {
        console.error({
          message: 'redelivery failed',
          aggregateUlid,
          // JSON.stringify() of an Error gives "{}". With the list of the fields, the log line
          // contains these fields of the error and of each cause (D-72).
          error:
            error instanceof ConsumerError
              ? error.toJSON()
              : JSON.parse(
                  JSON.stringify(error ?? null, ['name', 'message', 'code', 'stack', 'cause']),
                ),
        });
      }
      const { stoppedDeliveries } = await stats();
      if (stoppedDeliveries > 0) {
        console.warn({ message: 'stopped deliveries', stoppedDeliveries });
      }
    },
    ```

    `test/index.test.js`. This test does not make a stopped delivery. It makes sure that `scheduled()` runs without an error (D-79):

    ```js
    import { exports } from 'cloudflare:workers';
    import { stats } from 'durable-events';
    import { describe, expect, it } from 'vitest';

    // The type of exports.default has no method scheduled(). The JSDoc cast adds this method. Then the
    // type check passes (D-86). The test does not import src/index.js.
    const worker = /** @type {{ scheduled(): Promise<unknown> }} */ (
      /** @type {unknown} */ (exports.default)
    );

    describe('the Worker entry', () => {
      // Without consumers, redeliver() throws a USAGE error, and this test fails (D-79).
      it('runs the cron trigger', async () => {
        await worker.scheduled();

        expect((await stats()).stoppedDeliveries).toBe(0);
      });
    });
    ```

    `README.md`, section Architecture, after the list of Durable Object classes:

    ```md
    A cron trigger calls `scheduled()` every 5 minutes. `scheduled()` calls `redeliver()` for the stopped deliveries. If `stats()` shows stopped deliveries, `scheduled()` writes a warning (D-79).
    ```

    In the section Architecture, in the paragraph about the consumers, the sentence:

    ```md
    Then the next `save()` of the aggregate or the cron trigger delivers the events again.
    ```

    In the section Folder layout, the line of `index.js`:

    ```text
      index.js            the Worker entry: Zeg(), setupDurableEvents(), exports, fetch(), scheduled()
    ```

    In the section Admin calls, at the end of the first list:

    ```md
    - `scheduled()` in `src/index.js` already calls `redeliver()` and `stats()` (D-79).
    ```

    In the section Staging environment, the end of the last sentence of step 1:

    ```md
    for example `exports`, `triggers`, and `observability`.
    ```

11. If the section Architecture of `README.md` shows the event of the consumer, add the consumer to the flow (D-110). Do not change the flow in [Jobs of the libraries](#jobs-of-the-libraries) of this file. It shows the example as a pattern (D-116).

    `README.md`, section Architecture, in the flow `POST /api/users`, after the last line of a consumer:

    ```text
                reactors/WorkspaceReactor     -> command(new OpenWorkspace({ ... }))
    ```

12. Run `npx prettier --write` for each new or changed file (D-83, D-119).
13. Run `npm run check`.

### Add a read-model class

A read-model class is a SQLite Durable Object class that keeps one read model (D-60). The example adds `WorkspacesReadModel` and its projection `WorkspacesProjection`.

1. Give the class a name with a plural noun and `ReadModel` (D-50).
2. Make the class `src/read-models/<Class>.js` (D-61, D-63). Write the migrations as one object literal in the call of `runMigrations()`, in the constructor (D-64). Do not make a migrations file. Obey the rules of [durable-migrations](#durable-migrations). Give each RPC method a JSDoc `@param` and `@returns` (D-66).

   `src/read-models/WorkspacesReadModel.js`:

   ```js
   // The read-model class of the workspaces (D-60). One named instance, 'global', keeps all workspaces
   // (D-62).
   import { DurableObject } from 'cloudflare:workers';
   import { runMigrations } from 'durable-migrations';

   /** @typedef {{ ulid: string, ownerUlid: string }} Workspace */

   export class WorkspacesReadModel extends DurableObject {
     constructor(ctx, env) {
       super(ctx, env);
       // Do not catch an error from runMigrations(). Then no request gets the old schema (D-63).
       ctx.blockConcurrencyWhile(async () => {
         // The migrations of WorkspacesReadModel (D-64). Add a new migration only at the end. Do not
         // change, move, or remove a deployed migration. AGENTS.md gives all rules of
         // durable-migrations.
         runMigrations(ctx.storage, {
           create_workspaces: `
             CREATE TABLE workspaces (
               ulid       TEXT PRIMARY KEY,
               owner_ulid TEXT NOT NULL,
               version    INTEGER NOT NULL
             );
             CREATE INDEX workspaces_owner_ulid ON workspaces (owner_ulid);
           `,
         });
       });
     }

     // Writes a workspace for WorkspacesProjection. The version guard keeps the row if an event comes
     // again, or if an older event comes (D-56).
     /**
      * @param {{ ulid: string, ownerUlid: string, version: number }} workspace
      * @returns {void}
      */
     putWorkspace({ ulid, ownerUlid, version }) {
       this.ctx.storage.sql.exec(
         `INSERT INTO workspaces (ulid, owner_ulid, version) VALUES (?, ?, ?)
          ON CONFLICT (ulid) DO UPDATE SET owner_ulid = excluded.owner_ulid, version = excluded.version
          WHERE excluded.version > workspaces.version`,
         ulid,
         ownerUlid,
         version,
       );
     }

     // Returns the workspace of a user for GetWorkspaceHandler, or null if the user has no workspace.
     // The method returns only plain JSON values (D-65).
     /**
      * @param {string} ownerUlid
      * @returns {Workspace | null}
      */
     getWorkspaceOfOwner(ownerUlid) {
       const [workspace] = /** @type {Workspace[]} */ (
         this.ctx.storage.sql
           .exec(
             'SELECT ulid, owner_ulid AS ownerUlid FROM workspaces WHERE owner_ulid = ? ORDER BY ulid LIMIT 1',
             ownerUlid,
           )
           .toArray()
       );
       return workspace ?? null;
     }
   }
   ```

3. Export the class from the Worker entry, after the other class exports (D-61, D-126).

   `src/index.js`, after the last class export:

   ```js
   export { WorkspacesReadModel } from '#/read-models/WorkspacesReadModel.js';
   ```

4. In `wrangler.jsonc`, add a binding and an entry in `exports` (D-61). Do not add the field `migrations`. If `wrangler.jsonc` has an environment in the field `env`, also add the binding to the field `durable_objects` of the environment. An environment does not get this field from the top level.

   `wrangler.jsonc`, at the end of `durable_objects.bindings`:

   ```jsonc
   { "name": "WORKSPACES_READ_MODEL", "class_name": "WorkspacesReadModel" },
   ```

   At the end of `exports`:

   ```jsonc
   "WorkspacesReadModel": { "type": "durable-object", "storage": "sqlite" },
   ```

5. Run `npx wrangler types`. Then `env.WORKSPACES_READ_MODEL` has the type of the class (D-81).
6. Make the projection `src/consumers/projections/<Name>.js` (D-50, D-124). In the projection, write each row with a version guard (D-56). If `src/index.js` has no `scheduled()`, also do step 10 of [Add a consumer](#add-a-consumer) (D-79).

   `src/consumers/projections/WorkspacesProjection.js`:

   ```js
   // Writes each workspace event to WorkspacesReadModel (D-56).
   import { env } from 'cloudflare:workers';
   import { EventConsumer } from 'durable-events';
   import WorkspaceOpened from '#/events/WorkspaceOpened.js';

   export default class WorkspacesProjection extends EventConsumer {
     /** @param {import('durable-events').Recorded} event */
     async handle(event) {
       switch (true) {
         case event instanceof WorkspaceOpened:
           await env.WORKSPACES_READ_MODEL.getByName('global').putWorkspace({
             ulid: event.meta.aggregateUlid,
             ownerUlid: event.ownerUlid,
             version: event.meta.version,
           });
           break;
       }
     }
   }
   ```

7. If the projection gets more than one event class, write one case for each event class. `UsersProjection` is the example.
8. If the value of a field can change, do not make this field the primary key. Make the ULID of the aggregate the primary key of the row. Add an index on the field. The event has only the new value.
9. If the projection keeps data of an aggregate type that the project erases with `forget()`, add the method `forget()`. Add an RPC method that deletes the data. See [Erase personal data](#erase-personal-data) (D-73).
10. Add the test of the read-model class. Use a new instance for each test. Give each RPC method a test (D-86). A test cannot import the migrations of the constructor. Thus add the constant `migrationNames` with the name of each migration, in order. Compare the names in `_migrations` with this constant (D-86).

    `test/read-models/WorkspacesReadModel.test.js`:

    ```js
    import { runInDurableObject } from 'cloudflare:test';
    import { env } from 'cloudflare:workers';
    import { ulid } from 'durable-events';
    import { describe, expect, it } from 'vitest';

    // Each test uses a new instance. Thus each test starts with an empty database (D-86).
    const newReadModel = () => env.WORKSPACES_READ_MODEL.getByName(ulid());

    // The names of all migrations in the constructor of WorkspacesReadModel, in their order. A test
    // cannot import the migrations of the constructor. When you add a migration, add its name at the
    // end.
    const migrationNames = ['create_workspaces'];

    describe('WorkspacesReadModel', () => {
      it('runs all migrations in a new instance', async () => {
        const stub = newReadModel();

        const { tables, names } = await runInDurableObject(stub, (instance, state) => ({
          tables: state.storage.sql
            .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'workspaces'")
            .toArray(),
          names: state.storage.sql.exec('SELECT name FROM _migrations ORDER BY version').toArray(),
        }));

        expect(tables).toEqual([{ name: 'workspaces' }]);
        expect(names.map((row) => row.name)).toEqual(migrationNames);
      });

      it('returns null for a user without a workspace', async () => {
        expect(await newReadModel().getWorkspaceOfOwner(ulid())).toBeNull();
      });

      it('returns the workspace of a user', async () => {
        const stub = newReadModel();
        const workspaceUlid = ulid();
        const ownerUlid = ulid();

        await stub.putWorkspace({ ulid: workspaceUlid, ownerUlid, version: 1 });
        await stub.putWorkspace({ ulid: workspaceUlid, ownerUlid, version: 1 });

        expect(await stub.getWorkspaceOfOwner(ownerUlid)).toEqual({
          ulid: workspaceUlid,
          ownerUlid,
        });
      });
    });
    ```

11. Add the test of the projection. Give the same event two times (D-86). The projection writes to the instance `'global'`. Thus use new ULIDs as keys in the test (D-89).

    `test/consumers/projections/WorkspacesProjection.test.js`:

    ```js
    import { env } from 'cloudflare:workers';
    import { testEvent, ulid } from 'durable-events';
    import { describe, expect, it } from 'vitest';
    import WorkspacesProjection from '#/consumers/projections/WorkspacesProjection.js';
    import WorkspaceOpened from '#/events/WorkspaceOpened.js';

    describe('WorkspacesProjection', () => {
      // All tests of this file use the instance 'global'. Thus the test uses new ULIDs as keys (D-89).
      it('writes one row if the same event comes two times', async () => {
        const projection = new WorkspacesProjection();
        const aggregateUlid = ulid();
        const ownerUlid = ulid();
        const event = testEvent(new WorkspaceOpened({ ownerUlid }), { aggregateUlid, version: 1 });

        await projection.handle(event);
        await projection.handle(event);

        const workspace =
          await env.WORKSPACES_READ_MODEL.getByName('global').getWorkspaceOfOwner(ownerUlid);
        expect(workspace).toEqual({ ulid: aggregateUlid, ownerUlid });
      });
    });
    ```

12. If the new read model needs the old events, tell the person to run `replay()` for the projection (D-73, D-91). `README.md` shows the admin calls.
13. Add the class and its binding to the list of Durable Object classes in the section Architecture of `README.md` (D-110). If the section Staging environment of `README.md` shows the bindings, also add the binding there.

    `README.md`, section Architecture, at the end of the list of Durable Object classes:

    ```md
    - The read-model class `WorkspacesReadModel`, with the binding `WORKSPACES_READ_MODEL`.
    ```

    In the section Staging environment, in the field `bindings` of step 1, after the last binding:

    ```jsonc
    { "name": "WORKSPACES_READ_MODEL", "class_name": "WorkspacesReadModel" },
    ```

14. Run `npx prettier --write` for each new or changed file (D-83, D-119).
15. Run `npm run check`.

### Add a migration

A migration is a SQL change of the database of a read-model class. durable-migrations runs the new migrations at the next start of each instance (D-63). This recipe adds an index to `UsersReadModel`. The second example, [Add a column for a new state](#add-a-column-for-a-new-state), adds a column.

1. Add the migration at the end of the object literal in the call of `runMigrations()`, in the constructor. Give it a descriptive snake_case name that no other migration has (D-64). Then add the name of the migration at the end of the constant `migrationNames` of the read-model test (D-86).

   `src/read-models/UsersReadModel.js`, the constructor:

   ```js
   constructor(ctx, env) {
     super(ctx, env);
     // Do not catch an error from runMigrations(). Then no request gets the old schema (D-63).
     ctx.blockConcurrencyWhile(async () => {
       // The migrations of UsersReadModel (D-64). Add a new migration only at the end. Do not
       // change, move, or remove a deployed migration. AGENTS.md gives all rules of
       // durable-migrations.
       runMigrations(ctx.storage, {
         create_users: `
           CREATE TABLE users (
             ulid    TEXT PRIMARY KEY,
             email   TEXT NOT NULL,
             version INTEGER NOT NULL
           );
         `,
         add_users_email_index: 'CREATE INDEX users_email ON users (email);',
       });
     });
   }
   ```

   `test/read-models/UsersReadModel.test.js`, the constant `migrationNames`:

   ```js
   const migrationNames = ['create_users', 'add_users_email_index'];
   ```

2. Do not change, move, or remove a deployed migration. To correct an error, add a new migration (D-64).
3. Make sure that the migration is compatible with the old code that you can roll back to. See [durable-migrations](#durable-migrations).
4. If the project is in production and the migration is not safe in one deploy, make two changes. Tell the person to deploy the first change before the second change (D-64, D-91). See [durable-migrations](#durable-migrations).
5. Add a test on an instance with the old schema. The test makes the schema of the deployed code, adds old rows, and starts the instance again. A test cannot import the migrations of the constructor. Thus the test file keeps a copy of each deployed migration in the constant `deployedMigrations` (D-64).

   `test/read-models/UsersReadModel.test.js`: add `evictDurableObject` to the import from `'cloudflare:test'`. Add the import of `runMigrations` after the import of `ulid`. Keep the other imports.

   ```js
   import { evictDurableObject, runInDurableObject } from 'cloudflare:test';
   ```

   ```js
   import { runMigrations } from 'durable-migrations';
   ```

   After the constant `migrationNames`:

   ```js
   // A copy of the migrations of the deployed code, for the tests on an instance with the old schema.
   // When a person deploys a migration, add a copy of it at the end. Do not change the other entries.
   const deployedMigrations = {
     create_users: `
       CREATE TABLE users (
         ulid    TEXT PRIMARY KEY,
         email   TEXT NOT NULL,
         version INTEGER NOT NULL
       );
     `,
   };
   ```

   After the constant `deployedMigrations`:

   ```js
   // Makes the schema of the deployed code in a new instance, and adds two old rows. `deployed` is the
   // number of deployed migrations. Then the function stops the instance and returns a new stub. The
   // next call starts the instance again, and the constructor runs the new migrations (D-63).
   async function startWithOldSchema(deployed) {
     const name = ulid();
     const stub = env.USERS_READ_MODEL.getByName(name);

     // The constructor ran all migrations. Remove them, make the old schema, and add old rows. Two
     // users can have the same email address (D-53).
     const oldVersion = await runInDurableObject(stub, async (instance, state) => {
       await state.storage.deleteAll();
       runMigrations(
         state.storage,
         Object.fromEntries(Object.entries(deployedMigrations).slice(0, deployed)),
       );
       state.storage.sql.exec(
         `INSERT INTO users (ulid, email, version) VALUES (?, 'a@example.com', 1), (?, 'a@example.com', 1)`,
         ulid(),
         ulid(),
       );
       return state.storage.sql.exec('SELECT max(version) AS v FROM _migrations').one().v;
     });
     // Without this check, a setup that is not correct also passes.
     expect(oldVersion).toBe(deployed);

     // The type of evictDurableObject() accepts only a stub without a class. Thus the JSDoc cast goes
     // through unknown, as in the cron test (D-86).
     await evictDurableObject(/** @type {DurableObjectStub} */ (/** @type {unknown} */ (stub)));
     return env.USERS_READ_MODEL.getByName(name);
   }
   ```

   At the end of `describe()`:

   ```js
   // The deployed code has only the first migration. The constructor runs the new migrations on the
   // old rows.
   it('adds the index users_email to an instance with the old schema', async () => {
     const stub = await startWithOldSchema(1);

     const result = await runInDurableObject(stub, (instance, state) => ({
       version: state.storage.sql.exec('SELECT max(version) AS version FROM _migrations').one()
         .version,
       indexes: state.storage.sql
         .exec("SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'users_email'")
         .toArray(),
       rows: state.storage.sql.exec('SELECT COUNT(*) AS count FROM users').one().count,
     }));

     expect(result.version).toBe(migrationNames.length);
     expect(result.indexes).toEqual([{ name: 'users_email' }]);
     expect(result.rows).toBe(2);
   });
   ```

6. Give `startWithOldSchema()` the number of deployed migrations. Make sure that `deployedMigrations` contains a copy of each deployed migration, in the order of the constructor. If the project is not in production, the deployed migrations are the migrations before your change. If one change adds more than one migration, give this number to each old-schema test of the change.
7. Use `Object.fromEntries()` only in a test, not in the constructor of the read-model class. `slice()` keeps the order of the object keys. Add a new entry to `deployedMigrations` only at the end. Make sure that its SQL text is equal to the SQL text in the constructor. No test compares the two texts (D-64).
8. In the test, make sure that the result of the migration exists. For an index or a table, read `sqlite_master`. For a column, read `pragma_table_info()`, as in [Add a column for a new state](#add-a-column-for-a-new-state).
9. Add old rows that can break the new migration. For example, two rows with the same email address break a `UNIQUE` index.
10. If the migration changes many rows, measure its time. See [durable-migrations](#durable-migrations).
11. Run `npx prettier --write` for each new or changed file (D-83, D-119).
12. Run `npm run check`.

With `CREATE UNIQUE INDEX`, this test fails with the error `[migrations] Migration 2 (add_users_email_index) failed`, and the cause `UNIQUE constraint failed`. The example index is not `UNIQUE`, because two users can have the same email address (D-53).

#### Add a column for a new state

After the recipes [Add an event](#add-an-event) and [Add a command](#add-a-command), the user has a name. But `UsersReadModel` has no name. This example adds the column `name`, and the full chain from the migration to the API documents.

1. Add the migration at the end of the object literal in the call of `runMigrations()` (D-64). The column accepts `NULL`. Thus the old rows get `NULL`, and the old `INSERT` statements still work. See [durable-migrations](#durable-migrations), section "Schema compatible with old code". Then add the name of the migration at the end of the constant `migrationNames` of the read-model test (D-86).

   `src/read-models/UsersReadModel.js`, the constructor:

   ```js
   constructor(ctx, env) {
     super(ctx, env);
     // Do not catch an error from runMigrations(). Then no request gets the old schema (D-63).
     ctx.blockConcurrencyWhile(async () => {
       // The migrations of UsersReadModel (D-64). Add a new migration only at the end. Do not
       // change, move, or remove a deployed migration. AGENTS.md gives all rules of
       // durable-migrations.
       runMigrations(ctx.storage, {
         create_users: `
           CREATE TABLE users (
             ulid    TEXT PRIMARY KEY,
             email   TEXT NOT NULL,
             version INTEGER NOT NULL
           );
         `,
         add_users_email_index: 'CREATE INDEX users_email ON users (email);',
         add_users_name: 'ALTER TABLE users ADD COLUMN name TEXT DEFAULT NULL',
       });
     });
   }
   ```

   `test/read-models/UsersReadModel.test.js`, the constant `migrationNames`:

   ```js
   const migrationNames = ['create_users', 'add_users_email_index', 'add_users_name'];
   ```

2. Add an RPC method that writes the new column with a version guard (D-56). Give it a JSDoc `@param` and `@returns {void}` (D-66). The form of the SQL comes from the durable-events README, section Consumers (`UserMarkedActive`). For an event with no fields, the RPC method gets only `ulid` and `version`. Then the SQL sets a constant value, for example `SET deactivated = 1`.

   `src/read-models/UsersReadModel.js`, after the method `addUser()`:

   ```js
   // Writes the name of a user for UsersProjection. The version guard keeps the row if an event comes
   // again, or if an older event comes (D-56).
   /**
    * @param {{ ulid: string, name: string, version: number }} user
    * @returns {void}
    */
   putUserName({ ulid, name, version }) {
     this.ctx.storage.sql.exec(
       'UPDATE users SET name = ?, version = ? WHERE ulid = ? AND version < ?',
       name,
       version,
       ulid,
       version,
     );
   }
   ```

3. In the projection, add a case for the event. The case calls the new RPC method (D-56).

   `src/consumers/projections/UsersProjection.js`, after the import of `UserEmailChanged`:

   ```js
   import UserNameChanged from '#/events/UserNameChanged.js';
   ```

   In `handle()`, after the `break;` of the case group of `UserRegistered` and `UserEmailChanged`:

   ```js
   case event instanceof UserNameChanged:
     await env.USERS_READ_MODEL.getByName('global').putUserName({
       ulid: event.meta.aggregateUlid,
       name: event.name,
       version: event.meta.version,
     });
     break;
   ```

4. Return the new field from each RPC method for the query handlers. Change the typedef `User` and the `SELECT` statements. The field `name` has the type `string | null`. SQLite has no boolean type. For a boolean field, store the INTEGER 0 or 1. Then change the value to `true` or `false` before the RPC method returns the row, for example `deactivated: row.deactivated === 1` (D-65).

   `src/read-models/UsersReadModel.js`, the typedef:

   ```js
   /** @typedef {{ ulid: string, email: string, name: string | null }} User */
   ```

   The method `getUser()`. Replace the whole method:

   ```js
   // Returns one user for GetUserHandler, or null for an unknown ULID.
   /**
    * @param {string} ulid
    * @returns {User | null}
    */
   getUser(ulid) {
     const [user] = /** @type {User[]} */ (
       this.ctx.storage.sql
         .exec('SELECT ulid, email, name FROM users WHERE ulid = ?', ulid)
         .toArray()
     );
     return user ?? null;
   }
   ```

   In `listUsers()`:

   ```js
   'SELECT ulid, email, name FROM users WHERE ulid > ? ORDER BY ulid LIMIT ?',
   ```

5. Add a test of the new RPC method (D-86).

   `test/read-models/UsersReadModel.test.js`, at the end of `describe()`:

   ```js
   it('writes the name of a user, and keeps the name of the higher version', async () => {
     const stub = newReadModel();
     const userUlid = ulid();
     await stub.addUser({ ulid: userUlid, email: 'a@example.com', version: 1 });

     await stub.putUserName({ ulid: userUlid, name: 'Bob', version: 3 });
     await stub.putUserName({ ulid: userUlid, name: 'Ada', version: 2 });

     expect(await stub.getUser(userUlid)).toEqual({
       ulid: userUlid,
       email: 'a@example.com',
       name: 'Bob',
     });
   });
   ```

6. Add a test of the migration on an instance with the old schema. The function `startWithOldSchema()` and the constant `deployedMigrations` come from [Add a migration](#add-a-migration). In the order of the recipes, one change adds the two migrations. Thus the deployed code has only the first migration. `deployedMigrations` stays the same, and the example gives 1. If the project deployed the change of [Add a migration](#add-a-migration) before, add a copy of its migration to `deployedMigrations`. Then give 2 (step 6 of [Add a migration](#add-a-migration)).

   `test/read-models/UsersReadModel.test.js`, at the end of `describe()`:

   ```js
   // The deployed code has only the first migration. The old rows get NULL in the new column.
   it('adds the column name to an instance with the old schema', async () => {
     const stub = await startWithOldSchema(1);

     const result = await runInDurableObject(stub, (instance, state) => ({
       version: state.storage.sql.exec('SELECT max(version) AS version FROM _migrations').one()
         .version,
       columns: state.storage.sql
         .exec("SELECT name FROM pragma_table_info('users') WHERE name = 'name'")
         .toArray(),
       names: state.storage.sql.exec('SELECT name FROM users').toArray(),
     }));

     expect(result.version).toBe(migrationNames.length);
     expect(result.columns).toEqual([{ name: 'name' }]);
     expect(result.names).toEqual([{ name: null }, { name: null }]);
   });
   ```

7. Add a test of the projection. Give the same event two times, and an older event (D-56, D-86).

   `test/consumers/projections/UsersProjection.test.js`, after the import of `UserEmailChanged`:

   ```js
   import UserNameChanged from '#/events/UserNameChanged.js';
   ```

   At the end of `describe()`:

   ```js
   it('keeps the newer name if the same event or an older event comes again', async () => {
     const projection = new UsersProjection();
     const aggregateUlid = ulid();
     const named = testEvent(new UserNameChanged({ name: 'Bob' }), { aggregateUlid, version: 3 });

     await projection.handle(
       testEvent(new UserRegistered({ email: 'a@example.com' }), { aggregateUlid, version: 1 }),
     );
     await projection.handle(named);
     await projection.handle(named);
     await projection.handle(
       testEvent(new UserNameChanged({ name: 'Ada' }), { aggregateUlid, version: 2 }),
     );

     const user = await env.USERS_READ_MODEL.getByName('global').getUser(aggregateUlid);
     expect(user).toEqual({ ulid: aggregateUlid, email: 'a@example.com', name: 'Bob' });
   });
   ```

8. In each test that compares a full row, add the new field. In the example, these tests now expect `name: null`:

   `test/http/controllers/api/users.test.js`, in the test "registers a user and reads it":

   ```js
   expect(await read.json()).toEqual({ ulid: userUlid, email: 'a@example.com', name: null });
   ```

   In the test "changes the email address of a user":

   ```js
   expect(await read.json()).toEqual({ ulid: userUlid, email: 'b@example.com', name: null });
   ```

   `test/read-models/UsersReadModel.test.js`, in the test "keeps the row of the higher version":

   ```js
   expect(await stub.getUser(userUlid)).toEqual({
     ulid: userUlid,
     email: 'b@example.com',
     name: null,
   });
   ```

   `test/consumers/projections/UsersProjection.test.js`, in the test "keeps the newer email address if an older event comes again":

   ```js
   expect(user).toEqual({ ulid: aggregateUlid, email: 'b@example.com', name: null });
   ```

9. Change the response bodies in `public/index.html` and in the section API of `README.md` (D-78, D-110).

   `public/index.html`, the last cell of the row `GET /api/users/:ulid`:

   ```html
   <td>
     200 <code>{ "ulid": "...", "email": "...", "name": "..." }</code> (the name can be
     <code>null</code>)
   </td>
   ```

   `README.md`, section API, the row of `GET /api/users/:ulid` in the table:

   ```md
   | `GET /api/users/:ulid` | path `ulid` | `GetUser` | 200 `{ ulid, email, name }` |
   ```

   After the item of `POST /api/users` in the list below the table:

   ```md
   - `GET /api/users/:ulid` and `GET /api/users`: `name` is `null` if the user has no name.
   ```

   `README.md`, section Quick start, the last sentence of step 6:

   ```md
   The response gets status 200 and the body `{"ulid":"01KBY8Z3J5R7T9VWXYZ0123456","email":"b@example.com","name":null}`.
   ```

   `README.md`, section Architecture, the last line of the flow `GET /api/users/:ulid`:

   ```text
     -> 200 { "ulid": "...", "email": "...", "name": "..." }
   ```

10. If the project is in production, make two changes. Put the migration and the new RPC method in the first change. Put the projection case that calls the method in the second change. Tell the person to deploy the first change before the second change (D-64, D-91).
11. If the project is in production, put the projection case in the change that records the event. An earlier change is also correct. Then the read model gets each stored event of this class (D-91).
12. If the project stored events of this class before the projection case, `replay()` cannot fill all rows. The version guard refuses an event that is older than the row (D-56). Tell the person this limit (D-91). Ask the person what to do.
13. Run `npx prettier --write` for each new or changed file (D-83, D-119).
14. Run `npm run check`.

`replay()` can lose an event that changes only a part of a row. This loss occurs if the read model is empty and live deliveries continue during the replay. `putUserName()` changes only a part of a row. See [durable-events](#durable-events).

### Add a route

A route is an HTTP method and a path, and the controller that itty-router calls for them (D-47). An API route has a path under `/api`. A web route has a path outside `/api` (D-40). The example adds two API routes: `PUT /api/users/:ulid/name` for the command `ChangeUserName`, and `GET /api/users/:ulid/workspace` for the query `GetWorkspace`. For a web route, do the part [Add a web route](#add-a-web-route). The order of the recipes adds no web route.

1. Put the controller in `src/http/controllers/api/`, in the file of its aggregate type, for example `src/http/controllers/api/users.js`. For a new aggregate type, make a new file, for example `src/http/controllers/api/workspaces.js` (D-47). Name the controller with the name of its message in lower camel case and `Controller`, for example `changeUserNameController` for `ChangeUserName` (D-47, D-50).
2. In the controller, do the steps of the [Checklist](#routes) in their order (D-48). Put only ULIDs in the path. Put each other value in the query string or in the body (D-35). Write the `z.object()` of the body or of the query string inline, in the controller function (D-30).

   `src/http/controllers/api/users.js`, after the import of `ChangeUserEmail`:

   ```js
   import ChangeUserName from '#/commands/ChangeUserName.js';
   ```

   Before the comment of the function `getUserController()`:

   ```js
   // Changes the name of a user: PUT /api/users/:ulid/name. The response gets status 204 (D-49). The
   // controller does not examine the path ULID. load() refuses a value that is not a ULID. Then the
   // response gets status 404 (D-35).
   export async function changeUserNameController(request) {
     const body = z
       .object({ name: z.string().trim().min(1).max(100) })
       .parse(await request.json().catch(() => null));
     await command(new ChangeUserName({ userUlid: request.params.ulid, name: body.name }));
     return new Response(null, { status: 204 });
   }
   ```

   `src/http/controllers/api/workspaces.js`:

   ```js
   // The API controllers of the workspaces (D-47). A controller makes a message and dispatches the
   // message (D-21). A controller catches no error. The option catch of the API router gives the
   // status of each error (D-43).
   import { query } from '@otar/zeg';
   import GetWorkspace from '#/queries/GetWorkspace.js';

   // Returns the workspace of a user: GET /api/users/:ulid/workspace (D-48). The read model has no
   // row for a path value that is not a ULID. Thus the response gets status 404 (D-35).
   export async function getWorkspaceController(request) {
     return Response.json(await query(new GetWorkspace({ ownerUlid: request.params.ulid })));
   }
   ```

3. If two list queries use one path, select the query in the controller from the validated query string (D-46). For example, `GET /api/users?email=...` dispatches `ListUsersByEmail`, and `GET /api/users` dispatches `ListUsers`. In the order of the recipes, do not do this step.

   `ListUsersByEmail` is a list query (D-46). The RPC method compares the email address exactly. Thus it can use the index `users_email` of [Add a migration](#add-a-migration). If the read model has no index on the column `email`, first do [Add a migration](#add-a-migration). If the read model has the column `name` of [Add a column for a new state](#add-a-column-for-a-new-state), also select `name`.

   `src/queries/ListUsersByEmail.js`:

   ```js
   // The query to get one page of the users with an email address from UsersReadModel, in ULID order
   // (D-46).
   export default class ListUsersByEmail {
     /** @param {{ email: string, limit: number, after?: string }} fields */
     constructor({ email, limit, after }) {
       this.email = email;
       this.limit = limit;
       this.after = after;
     }
   }
   ```

   `src/queries/ListUsersByEmailHandler.js`:

   ```js
   // Reads one page of the users with an email address from the read model (D-23).
   import { env } from 'cloudflare:workers';

   export default class ListUsersByEmailHandler {
     /** @param {import('./ListUsersByEmail.js').default} message */
     handle({ email, limit, after }) {
       return env.USERS_READ_MODEL.getByName('global').listUsersByEmail({ email, limit, after });
     }
   }
   ```

   `src/read-models/UsersReadModel.js`, after the method `listUsers()`:

   ```js
   // Returns one page of the users with an email address for ListUsersByEmailHandler, in ULID order
   // (D-46). The SQL compares the email address exactly. Thus it can use the index users_email.
   /**
    * @param {{ email: string, limit: number, after?: string }} page
    * @returns {{ users: User[], next: string | null }}
    */
   listUsersByEmail({ email, limit, after }) {
     const rows = /** @type {User[]} */ (
       this.ctx.storage.sql
         .exec(
           'SELECT ulid, email FROM users WHERE email = ? AND ulid > ? ORDER BY ulid LIMIT ?',
           email,
           after ?? '',
           limit + 1,
         )
         .toArray()
     );
     const users = rows.slice(0, limit);
     return { users, next: rows.length > limit ? users.at(-1).ulid : null };
   }
   ```

   `test/read-models/UsersReadModel.test.js`, at the end of `describe()`:

   ```js
   it('lists the users with an email address in pages, in ULID order', async () => {
     const stub = newReadModel();
     const ulids = [ulid(), ulid(), ulid()].sort();
     for (const userUlid of ulids) {
       await stub.addUser({ ulid: userUlid, email: 'a@example.com', version: 1 });
     }
     await stub.addUser({ ulid: ulid(), email: 'b@example.com', version: 1 });

     const first = await stub.listUsersByEmail({ email: 'a@example.com', limit: 2 });
     const second = await stub.listUsersByEmail({
       email: 'a@example.com',
       limit: 2,
       after: first.next,
     });
     const none = await stub.listUsersByEmail({ email: 'c@example.com', limit: 2 });

     expect(first.users.map((user) => user.ulid)).toEqual(ulids.slice(0, 2));
     expect(first.next).toBe(ulids[1]);
     expect(second.users.map((user) => user.ulid)).toEqual(ulids.slice(2));
     expect(second.next).toBeNull();
     expect(none).toEqual({ users: [], next: null });
   });
   ```

   `src/http/controllers/api/users.js`, after the import of `ListUsers`:

   ```js
   import ListUsersByEmail from '#/queries/ListUsersByEmail.js';
   ```

   The function `listUsersController()`. Replace the whole function:

   ```js
   // Returns one page of users: GET /api/users?limit=20&after=<ULID> (D-45, D-46). With the field
   // email in the query string, the controller dispatches ListUsersByEmail. A path contains only
   // ULIDs (D-35).
   export async function listUsersController(request) {
     const { limit, after, email } = z
       .object({
         limit: z.coerce.number().int().min(1).max(100).default(20),
         // z.ulid() also accepts small letters. The read model compares the bytes of the ULIDs. Thus
         // the schema accepts only capital letters (D-35).
         after: z.ulid().uppercase().optional(),
         email: z.email().optional(),
       })
       .parse(request.query);
     if (email !== undefined) {
       return Response.json(await query(new ListUsersByEmail({ email, limit, after })));
     }
     return Response.json(await query(new ListUsers({ limit, after })));
   }
   ```

   Change the row of `GET /api/users` in the section API of `README.md` (D-110):

   ```md
   | `GET /api/users` | query `limit`, `after`, `email?` | `ListUsers` or `ListUsersByEmail` | 200 `{ users, next }` |
   ```

   Add this sentence at the end of the item of `GET /api/users` in the list below the table:

   ```md
   With the field `email` in the query string, the response contains only the users with this email address (D-46).
   ```

   Change the first cell of the row of `GET /api/users` in `public/index.html` (D-78):

   ```html
   <td>
     <code>GET /api/users?limit=20&amp;after=:ulid&amp;email=...</code> (<code>email</code>
     is optional)
   </td>
   ```

   Add a route test for the lookup (D-46, D-86). All tests of the file use the instance `'global'`. Thus the email address contains a new ULID (D-89). The test registers the user with the function `register()` of the test file. If the test file has no function `register()`, first add the function of step 8.

   `test/http/controllers/api/users.test.js`, before the test "lists the users in pages":

   ```js
   it('finds the users with an email address', async () => {
     const email = `${ulid().toLowerCase()}@example.com`;
     const userUlid = await register(email);

     const found = await api('GET', `/users?email=${encodeURIComponent(email)}`);
     const none = await api('GET', `/users?email=${encodeURIComponent(`x${email}`)}`);
     const wrong = await api('GET', '/users?email=not-an-email');

     expect((await found.json()).users.map((user) => user.ulid)).toEqual([userUlid]);
     expect(none.status).toBe(200);
     expect((await none.json()).users).toEqual([]);
     expect(wrong.status).toBe(400);
   });
   ```

4. Add the route to `apiRoutes()` in `src/http/routes/api.js` (D-40, D-47). Write the path without `/api`, because the API router has the base path `/api` (D-40). If two routes of the list can match the same path, register the route with the fixed path first (D-47). If the project has no file `src/http/routes/api.js`, first make it. The end of [Remove the example](#remove-the-example) gives its code. In that code, do not use the import and the route of the example. Add the import and the route of your controller as this step shows.

   `src/http/routes/api.js`, the import from `#/http/controllers/api/users.js`. Add `changeUserNameController` to it:

   ```js
   import {
     changeUserEmailController,
     changeUserNameController,
     getUserController,
     listUsersController,
     registerUserController,
   } from '#/http/controllers/api/users.js';
   ```

   After the import from `#/http/controllers/api/users.js`:

   ```js
   import { getWorkspaceController } from '#/http/controllers/api/workspaces.js';
   ```

   In `apiRoutes()`, after `router.put('/users/:ulid/email', changeUserEmailController);`:

   ```js
   router.put('/users/:ulid/name', changeUserNameController);
   ```

   At the end of `apiRoutes()`:

   ```js
   router.get('/users/:ulid/workspace', getWorkspaceController);
   ```

5. Add the route to the API table in `public/index.html` (D-78).

   `public/index.html`, in the table body. Put the row of `PUT /api/users/:ulid/name` after the row of `PUT /api/users/:ulid/email`. Put the row of `GET /api/users/:ulid/workspace` after the last row of an API route:

   ```html
   <tr>
     <td><code>PUT /api/users/:ulid/name</code></td>
     <td><code>{ "name": "..." }</code></td>
     <td>204</td>
   </tr>
   ```

   ```html
   <tr>
     <td><code>GET /api/users/:ulid/workspace</code></td>
     <td>none</td>
     <td>200 <code>{ "ulid": "...", "ownerUlid": "..." }</code></td>
   </tr>
   ```

6. Add a row for the route to the table of the section API of `README.md` (D-110). The columns are Route, Input, Message, and Success. Put the rows in the same places as in `public/index.html`:

   ```md
   | `PUT /api/users/:ulid/name` | path `ulid`, body `{ name }` | `ChangeUserName` | 204 |
   ```

   ```md
   | `GET /api/users/:ulid/workspace` | path `ulid` | `GetWorkspace` | 200 `{ ulid, ownerUlid }` |
   ```

7. If a route changes the body of a response that exists, change the column Success of that route (D-78, D-110). This column is in `public/index.html` and in the section API of `README.md`. Also change the responses of the route in the sections Quick start and Architecture of `README.md` (D-110).
8. Add route tests with `exports.default.fetch()` (D-86). Do a test of the success. If the route has a body or a query string, do a test of the status 400. If the route has a path ULID, do a test of the status 404 for an unknown aggregate. Also do a test of the status 404 for a path ULID that is not valid (D-35). If the route has a body, send a body that is valid in the two tests of the status 404. A body that is not valid gets status 400 before the handler loads the aggregate (D-35). Give the test file the name of the controller file, for example `test/http/controllers/api/workspaces.test.js` for `src/http/controllers/api/workspaces.js` (D-88).

   Register each user with the function `register()` of the test file. It returns the ULID that the controller made (D-34). If the test file has no function `register()`, add this function after the function `api()`:

   ```js
   // Registers a user and returns the ULID that the controller made (D-34).
   async function register(email) {
     const response = await api('POST', '/users', { email });
     return (await response.json()).ulid;
   }
   ```

   `test/http/controllers/api/users.test.js`, before the test "lists the users in pages":

   ```js
   it('changes the name of a user', async () => {
     const userUlid = await register('a@example.com');

     const changed = await api('PUT', `/users/${userUlid}/name`, { name: 'Ada' });
     const read = await api('GET', `/users/${userUlid}`);

     expect(changed.status).toBe(204);
     expect(await read.json()).toEqual({ ulid: userUlid, email: 'a@example.com', name: 'Ada' });
   });

   it('returns status 400 for an empty name, and status 404 for an unknown user and for a path ULID that is not valid', async () => {
     const userUlid = await register('a@example.com');

     expect((await api('PUT', `/users/${userUlid}/name`, { name: ' ' })).status).toBe(400);
     expect((await api('PUT', `/users/${ulid()}/name`, { name: 'Ada' })).status).toBe(404);
     expect((await api('PUT', '/users/not-a-ulid/name', { name: 'Ada' })).status).toBe(404);
   });
   ```

   `test/http/controllers/api/workspaces.test.js`. The file has its own functions `api()` and `register()`:

   ```js
   import { exports } from 'cloudflare:workers';
   import { ulid } from 'durable-events';
   import { describe, expect, it } from 'vitest';

   // Sends a request to the Worker, as an end user does (D-86).
   function api(method, path, body) {
     return exports.default.fetch(`https://example.com/api${path}`, {
       method,
       headers: { 'content-type': 'application/json' },
       body: body === undefined ? undefined : JSON.stringify(body),
     });
   }

   // Registers a user and returns the ULID that the controller made (D-34).
   async function register(email) {
     const response = await api('POST', '/users', { email });
     return (await response.json()).ulid;
   }

   describe('the workspace API routes', () => {
     it('returns the workspace of a new user', async () => {
       const userUlid = await register('a@example.com');

       const response = await api('GET', `/users/${userUlid}/workspace`);

       expect(response.status).toBe(200);
       expect(await response.json()).toEqual({ ulid: expect.any(String), ownerUlid: userUlid });
     });

     it('returns status 404 for an unknown user, and for a path ULID that is not valid', async () => {
       expect((await api('GET', `/users/${ulid()}/workspace`)).status).toBe(404);
       expect((await api('GET', '/users/not-a-ulid/workspace')).status).toBe(404);
     });
   });
   ```

9. Run `npx prettier --write` for each new or changed file (D-83, D-119).
10. Run `npm run check`.

#### Create an aggregate with a route

A create controller makes the ULID of the new aggregate with `ulid()` of durable-events. The request body has no ULID (D-34). The kit has no protection against a repeated create request. A repeated request makes a second aggregate with a new ULID (D-36). The route `POST /api/users` of the kit is the example. The code of this part is a copy of this kit code (D-112). The command of the route is in [Create an aggregate](#create-an-aggregate).

1. In the controller, make the ULID with `ulid()`. Do not put a field `ulid` into the zod schema of the body (D-34). zod removes each unknown field. Thus a field `ulid` in the body changes nothing.
2. Return status 201 and the ULID (D-34). Do not catch a `ConsumerError` in the controller. After a `ConsumerError`, the router returns status 202 with the body `{ ulid }` (D-44). Thus the controller has no variable and no branch for this response.

   `src/http/controllers/api/users.js`, the imports of the create route and the function `registerUserController()`:

   ```js
   import { command } from '@otar/zeg';
   import { ulid } from 'durable-events';
   import { z } from 'zod';
   import RegisterUser from '#/commands/RegisterUser.js';

   // Registers a user: POST /api/users (D-45). The controller makes the ULID of the new user (D-34).
   export async function registerUserController(request) {
     // A body that is not JSON becomes null. Then zod refuses it, and the response gets status 400
     // (D-37).
     const body = z.object({ email: z.email() }).parse(await request.json().catch(() => null));
     const userUlid = ulid();
     await command(new RegisterUser({ userUlid, email: body.email }));
     return Response.json({ ulid: userUlid }, { status: 201 });
   }
   ```

   If the project has no file `src/http/routes/api.js`, make it with the code at the end of [Remove the example](#remove-the-example). That code contains this route already. Else add the route to the file.

   `src/http/routes/api.js`, the import from `#/http/controllers/api/users.js`. If the file has this import already, add `registerUserController` to it:

   ```js
   import { registerUserController } from '#/http/controllers/api/users.js';
   ```

   In `apiRoutes()`:

   ```js
   router.post('/users', registerUserController);
   ```

3. Add the route to the API tables. Do steps 5 and 6 of [Add a route](#add-a-route) (D-78, D-110).
4. Add the route tests (D-86). Register an aggregate and read it. Send two requests with the same data. Make sure that each response contains a new ULID (D-34, D-36). Also send a body that is not valid and a body that is not JSON.

   `test/http/controllers/api/users.test.js`:

   ```js
   import { exports } from 'cloudflare:workers';
   import { ulid } from 'durable-events';
   import { describe, expect, it } from 'vitest';

   // Sends a request to the Worker, as an end user does (D-86).
   function api(method, path, body) {
     return exports.default.fetch(`https://example.com/api${path}`, {
       method,
       headers: { 'content-type': 'application/json' },
       body: body === undefined ? undefined : JSON.stringify(body),
     });
   }

   describe('the user API routes', () => {
     it('registers a user and reads it', async () => {
       const created = await api('POST', '/users', { email: 'a@example.com' });
       expect(created.status).toBe(201);
       const { ulid: userUlid } = await created.json();

       const read = await api('GET', `/users/${userUlid}`);

       expect(read.status).toBe(200);
       expect(await read.json()).toEqual({ ulid: userUlid, email: 'a@example.com' });
     });

     it('makes a new ULID for each request, and ignores a ULID in the body', async () => {
       const bodyUlid = ulid();

       const first = await api('POST', '/users', { ulid: bodyUlid, email: 'a@example.com' });
       const second = await api('POST', '/users', { ulid: bodyUlid, email: 'a@example.com' });
       const firstUlid = (await first.json()).ulid;
       const secondUlid = (await second.json()).ulid;

       expect(first.status).toBe(201);
       expect(second.status).toBe(201);
       expect(firstUlid).not.toBe(bodyUlid);
       expect(secondUlid).not.toBe(firstUlid);
     });

     it('returns status 400 with the zod issues for a body that is not valid', async () => {
       const response = await api('POST', '/users', { email: 'not an email' });

       expect(response.status).toBe(400);
       expect(response.headers.get('content-type')).toBe('application/problem+json');
       const problem = await response.json();
       expect(problem.code).toBe('VALIDATION');
       expect(problem.errors[0].path).toEqual(['email']);
     });

     // The controller changes a body that is not JSON into null. Then zod refuses the null (D-37).
     it('returns status 400 for a body that is not JSON', async () => {
       const response = await exports.default.fetch('https://example.com/api/users', {
         method: 'POST',
         body: 'not JSON',
       });

       expect(response.status).toBe(400);
       const problem = await response.json();
       expect(problem.code).toBe('VALIDATION');
       expect(problem.errors).toHaveLength(1);
       expect(problem.errors[0]).toMatchObject({ path: [], code: 'invalid_type' });
     });
   });
   ```

   The test "registers a user and reads it" reads the user with `GET /api/users/:ulid`. If the project has no GET route for the aggregate, add the GET route first. See [Add a query](#add-a-query). The test "makes a new ULID for each request, and ignores a ULID in the body" is the only test that sends a ULID in a body. The other tests register a user with the function `register()` of step 8 of [Add a route](#add-a-route).

5. Run `npx prettier --write` for each new or changed file (D-83, D-119).
6. Run `npm run check`.

#### Add a web route

A web route has a path outside `/api`. Its controller returns an HTML page (D-40, D-48). An error of a web route gets an error page, not a problem response (D-42). The kit route `GET /users/:ulid` is the example. The code of step 2 is a copy of its kit controller. The code of step 5 is a copy of lines of its kit test.

1. Put the controller in `src/http/controllers/web/`, in the file of its aggregate type, for example `src/http/controllers/web/users.js` (D-47). Name the controller as in step 1 of [Add a route](#add-a-route). An API controller and a web controller can have the same name, because the folder shows the kind (D-47).
2. In the controller, do the steps of the [Checklist](#routes) in their order (D-48). Make the body of the page with the tag `html`. Return the page with `htmlPage(title, body)` of `src/lib/html.js` (D-48, D-128). The tag `html` escapes each value in the template. If `body` is a plain string, `htmlPage()` escapes it. Thus a template without the tag shows its markup as text. Obey the rules of the checklist part [HTML pages](#html-pages) (D-128):
   - Put a value in an attribute only inside quotes.
   - Do not put a value of an end user into a `script` element, a `style` element, or a comment. Do not use it as a tag name or as an attribute name.
   - Use `raw()` only for HTML that the code makes.
   - Use `html` only as the tag of a template literal.
   - Validate a URL value with zod.
   - Put CSS and scripts in files in `public/`.

   `src/http/controllers/web/users.js`:

   ```js
   // The web controllers of the users (D-45, D-47). A web controller returns an HTML page. The tag
   // html`...` escapes each value in the page (D-48, D-128).
   import { query } from '@otar/zeg';
   import { html, htmlPage } from '#/lib/html.js';
   import GetUser from '#/queries/GetUser.js';

   // Returns an HTML page with the email address of a user: GET /users/:ulid (D-45).
   export async function getUserController(request) {
     const user = /** @type {{ ulid: string, email: string }} */ (
       await query(new GetUser({ userUlid: request.params.ulid }))
     );
     return htmlPage(
       'User',
       html`<h1>User</h1>
         <p>Email address: ${user.email}</p>`,
     );
   }
   ```

3. Add the route to `webRoutes()` in `src/http/routes/web.js`, for example `router.get('/users/:ulid', getUserController);` (D-40, D-47). The web router has no base path. Thus write the full path. Import the controller with its import alias, for example `import { getUserController } from '#/http/controllers/web/users.js';` (D-127). Do not give the route the path of a file in `public/`, for example `/` (D-45, D-78). If the project has no file `src/http/routes/web.js`, first make it. The end of [Remove the example](#remove-the-example) gives its code. In that code, do not use the import and the route of the example. Add the import and the route of your controller as this step shows.
4. Add a row for the route to the table in `public/index.html` (D-78). Also add a row to the table of the section API of `README.md` (D-110). The rows of `GET /users/:ulid` are the example.
5. Add the route tests in `test/http/controllers/web/`, for example `test/http/controllers/web/users.test.js` (D-86, D-88). Send each request with `exports.default.fetch()`, without `/api` in the path. Do the tests of step 8 of [Add a route](#add-a-route). Make sure that each response has the correct status and the content type `text/html; charset=utf-8`. For an error, make sure that the page contains the status, for example `<h1>404 Not Found</h1>` (D-42). Do not compare markup across two lines (D-128). Also make sure that the page and the error page have the two headers of `htmlPage()` (D-86, D-128).

   `test/http/controllers/web/users.test.js`, the constant of the policy, before `describe()`:

   ```js
   // The Content-Security-Policy header of each page and of each error page.
   const policy = "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
   ```

   In the test of the page and in the test of the error page:

   ```js
   expect(response.headers.get('content-security-policy')).toBe(policy);
   expect(response.headers.get('x-content-type-options')).toBe('nosniff');
   ```

6. Run `npx prettier --write` for each new or changed file (D-83, D-119).
7. Run `npm run check`.

### Change an event

The stored events do not change, except when `forget()` erases a payload. durable-events runs the upcasters of an event class each time it reads a stored event: in `load()`, in a delivery, and in `replay()` (D-73).

The current version of an event class is the number of its upcasters plus 1. The event store keeps this version with each event. For a stored event, the library runs only the upcasters after its stored version.

The example renames the event `UserNameChanged` to `UserDisplayNameChanged`. It also renames the field `name` to `displayName`. The example applies after the recipes [Add an event](#add-an-event), [Add a command](#add-a-command), and [Add a column for a new state](#add-a-column-for-a-new-state). To change an event that the kit has, replace the names of the example with your names.

1. If the event gets a new name, rename the file with `git mv`, for example `git mv src/events/UserNameChanged.js src/events/UserDisplayNameChanged.js`. If git does not track the file, use `mv`. Examples are a new file that is not in a commit, and a project that is not a git repository.
2. Give the class the new name of the file (D-120). Add the old class name to `static formerNames` (D-50). Then the stored events with the old name load as the renamed class.
3. If the fields change, add an upcaster at the end of `static upcasters` (D-73). An upcaster changes a stored payload by one version.
4. In an upcaster, put `...payload` last. Then a field that the stored event already has keeps its stored value.
5. Make each upcaster synchronous. Make it return a plain object with JSON values.
6. Do not remove or reorder an upcaster. Do not remove an event class that has stored events.
7. For a new field, use an upcaster to give a value to the old events. Do not use a default value in the constructor (D-51).
8. If the old events cannot give the value of a new field, give `null` in the upcaster. Then give the field the JSDoc type `string | null`. If `null` changes the meaning of the data, ask the person.

   `src/events/UserDisplayNameChanged.js`:

   ```js
   // A user changed the display name. The class name is stored data. The old name of the class is in
   // `static formerNames` (D-50). The constructor has one parameter: an object with named fields
   // (D-38).
   export default class UserDisplayNameChanged {
     // The stored events with the old class name load as this class (D-50).
     static formerNames = ['UserNameChanged'];

     // Each function changes a stored payload by one version. Add new functions only at the end. Do
     // not remove or reorder them (D-73).
     /** @type {((payload: Record<string, unknown>) => Record<string, unknown>)[]} */
     static upcasters = [
       // Version 1 to 2: the field name is now displayName (D-73).
       ({ name, ...payload }) => ({ displayName: name, ...payload }),
     ];

     /** @param {{ displayName: string }} fields */
     constructor({ displayName }) {
       this.displayName = displayName;
     }
   }
   ```

9. Search the whole project for the old class name: `src/`, `test/`, `README.md`, and `docs/`. Change each place that you find, also in the comments. Keep the old name only in `static formerNames`. For example: `grep -rn UserNameChanged src test README.md docs`.
10. If the event gets a new field, give the field in each place that makes the event:
    - the aggregate method
    - each test that calls the constructor.
11. Change the aggregates and the consumers that use the event to the new shape.

    `src/aggregates/UserAggregateRoot.js`, the import that replaces the import of `UserNameChanged`. Keep the import aliases in alphabetical order (D-127). Thus put this import before the import of `UserEmailChanged`:

    ```js
    import UserDisplayNameChanged from '#/events/UserDisplayNameChanged.js';
    ```

    In `changeName()`, the call of `recordThat()`. The method still returns nothing (D-52):

    ```js
    this.recordThat(new UserDisplayNameChanged({ displayName: name }));
    ```

    In `applyEvents()`, the case that replaces the case of `UserNameChanged`:

    ```js
    case event instanceof UserDisplayNameChanged:
      this.name = event.displayName;
      break;
    ```

    `src/commands/ChangeUserNameHandler.js`, the comment:

    ```js
    // Loads a user, calls changeName(), and calls save(). The user records UserDisplayNameChanged
    // (D-22). The handler returns nothing (D-29).
    ```

    `src/consumers/projections/UsersProjection.js`, the import that replaces the import of `UserNameChanged`. Keep the import aliases in alphabetical order (D-127). Thus put this import before the import of `UserEmailChanged`:

    ```js
    import UserDisplayNameChanged from '#/events/UserDisplayNameChanged.js';
    ```

    In `handle()`, the case that replaces the case of `UserNameChanged`:

    ```js
    case event instanceof UserDisplayNameChanged:
      await env.USERS_READ_MODEL.getByName('global').putUserName({
        ulid: event.meta.aggregateUlid,
        name: event.displayName,
        version: event.meta.version,
      });
      break;
    ```

12. In the tests, use the new class name and the new fields. Change `test/aggregates/UserAggregateRoot.test.js` and `test/consumers/projections/UsersProjection.test.js`. Import `UserDisplayNameChanged`. Use `new UserDisplayNameChanged({ displayName: 'Ada' })`. Also change the names of the tests that name the event.

    `test/aggregates/UserAggregateRoot.test.js`, the import that replaces the import of `UserNameChanged`. Keep the import aliases in alphabetical order (D-127). Thus put this import before the import of `UserEmailChanged`:

    ```js
    import UserDisplayNameChanged from '#/events/UserDisplayNameChanged.js';
    ```

    The two tests that name the event:

    ```js
    it('applies UserDisplayNameChanged', () => {
      const user = UserAggregateRoot.fromHistory(ulid(), [
        new UserRegistered({ email: 'a@example.com' }),
        new UserDisplayNameChanged({ displayName: 'Ada' }),
      ]);

      expect(user.name).toBe('Ada');
    });

    it('records UserDisplayNameChanged for a new name', () => {
      const user = UserAggregateRoot.fromHistory(ulid(), [
        new UserRegistered({ email: 'a@example.com' }),
      ]);

      user.changeName('Ada');

      expect(user.unsavedEvents).toHaveLength(1);
      expect(user.unsavedEvents[0]).toBeInstanceOf(UserDisplayNameChanged);
      expect(user.name).toBe('Ada');
    });
    ```

    In the test "records nothing for the same name":

    ```js
    new UserDisplayNameChanged({ displayName: 'Ada' }),
    ```

    `test/consumers/projections/UsersProjection.test.js`, the import that replaces the import of `UserNameChanged`. Keep the import aliases in alphabetical order (D-127). Thus put this import before the import of `UserEmailChanged`:

    ```js
    import UserDisplayNameChanged from '#/events/UserDisplayNameChanged.js';
    ```

    In the test "keeps the newer name if the same event or an older event comes again":

    ```js
    const named = testEvent(new UserDisplayNameChanged({ displayName: 'Bob' }), {
      aggregateUlid,
      version: 3,
    });
    ```

    ```js
    await projection.handle(
      testEvent(new UserDisplayNameChanged({ displayName: 'Ada' }), { aggregateUlid, version: 2 }),
    );
    ```

13. Add a test of each new upcaster. Give it a payload of the old version and a payload of the new version.

    `test/events/UserDisplayNameChanged.test.js`:

    ```js
    import { describe, expect, it } from 'vitest';
    import UserDisplayNameChanged from '#/events/UserDisplayNameChanged.js';

    describe('UserDisplayNameChanged', () => {
      const [toVersion2] = UserDisplayNameChanged.upcasters;

      it('changes the field name of a version 1 payload to displayName', () => {
        expect(toVersion2({ name: 'Ada' })).toEqual({ displayName: 'Ada' });
      });

      it('keeps a payload that has the new fields already', () => {
        expect(toVersion2({ displayName: 'Ada' })).toEqual({ displayName: 'Ada' });
      });
    });
    ```

14. If the project is in production, tell the person not to roll back past the deploy of this change. This rule starts when the new code stores an event. Old code cannot load the new events. See [Rollbacks](#rollbacks).
15. Run `npx prettier --write` for each new or changed file (D-83, D-119).
16. Run `npm run check`.

### Erase personal data

`forget(ulid)` of an aggregate class erases the payloads and the metadata of all events of the aggregate. Then it calls `forget()` of each consumer, so that each consumer can erase its own data (D-73).

After `forget()`, `load()` and `save()` of this ULID throw an error with the code `AGGREGATE_FORGOTTEN`. The response then gets status 410 (D-43). The example adds `DELETE /api/users/:ulid`.

`ForgetUserHandler` is the second exception of D-22. It loads the user to make sure that the user exists. Then it calls `forget()`, not `save()` (D-22, D-73).

1. Add a command pair for the erasure (D-22).

   `src/commands/ForgetUser.js`:

   ```js
   // The command to erase the personal data of a user (D-73). The controller did not examine
   // userUlid. load() refuses a value that is not a ULID (D-35).
   export default class ForgetUser {
     /** @param {{ userUlid: string }} fields */
     constructor({ userUlid }) {
       this.userUlid = userUlid;
     }
   }
   ```

2. In the handler, first make sure that the aggregate exists. `forget()` of an unknown ULID also marks this ULID as forgotten.
3. For a forgotten aggregate, call `forget()` again. Then `forget()` of each consumer runs again, for example after a `ConsumerError`.

   `src/commands/ForgetUserHandler.js`:

   ```js
   // Erases the personal data of a user with forget() of durable-events (D-73). forget() erases the
   // payloads of all events of the user, and calls forget() of each consumer. This handler is the
   // second exception of D-22: it calls forget(), not save(). The handler returns nothing (D-29).
   import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

   export default class ForgetUserHandler {
     /** @param {import('./ForgetUser.js').default} message */
     async handle({ userUlid }) {
       // forget() of an unknown ULID also marks this ULID as forgotten. Thus first make sure that the
       // user exists. For a forgotten user, forget() runs again. This also runs forget() of each
       // consumer again, for example after a ConsumerError (D-22, D-73).
       const user = await UserAggregateRoot.load(userUlid).catch((error) => {
         if (error.code === 'AGGREGATE_FORGOTTEN') {
           return null;
         }
         throw error;
       });
       if (user?.version === 0) {
         throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });
       }
       await UserAggregateRoot.forget(userUlid);
     }
   }
   ```

4. In each consumer that keeps data of the aggregate, add the method `forget(aggregateUlid, aggregateType)` (D-73).
5. In `forget()`, erase only the data of the aggregate type of the consumer. Two aggregates of different types can have the same ULID.

   `src/consumers/projections/UsersProjection.js`, after the method `handle()`:

   ```js
   // forget() of an aggregate calls this method for each aggregate type (D-73). Two aggregates of
   // different types can have the same ULID. Thus the method deletes the row only for a user.
   /**
    * @param {string} aggregateUlid
    * @param {string} aggregateType
    */
   async forget(aggregateUlid, aggregateType) {
     if (aggregateType !== 'UserAggregateRoot') {
       return;
     }
     await env.USERS_READ_MODEL.getByName('global').deleteUser(aggregateUlid);
   }
   ```

6. The data of another aggregate type can contain the ULID of the user. If a consumer keeps only this data, do not give this consumer a method `forget()` (D-73). An example is `WorkspacesProjection`. After the erasure of a user, the workspace row stays.
7. Add the RPC method that deletes the row to the read-model class (D-66).

   `src/read-models/UsersReadModel.js`, before the method `getUser()`:

   ```js
   // Deletes a user for the method forget() of UsersProjection (D-73).
   /**
    * @param {string} ulid
    * @returns {void}
    */
   deleteUser(ulid) {
     this.ctx.storage.sql.exec('DELETE FROM users WHERE ulid = ?', ulid);
   }
   ```

8. If the project is in production, make one change with only the new RPC method. Tell the person to deploy this change before the change that calls the method (D-91).
9. Add the route. After a `ConsumerError` of `forget()`, the router returns status 202 with the body `{ ulid }` (D-44). The cron trigger does not repeat `forget()`. Thus the end user sends the request again. The controller `forgetUserController` is in the file of the API controllers of the user (D-47).

   `src/http/controllers/api/users.js`, before the import of `RegisterUser`:

   ```js
   import ForgetUser from '#/commands/ForgetUser.js';
   ```

   Before the comment of the function `getUserController()`:

   ```js
   // Erases the personal data of a user: DELETE /api/users/:ulid (D-73). The response gets status 204
   // (D-49). The controller does not examine the path ULID. load() refuses a value that is not a ULID.
   // Then the response gets status 404 (D-35). After a ConsumerError of forget(), the router returns
   // status 202 with the body { ulid } (D-44). The cron trigger does not repeat forget(). Thus the end
   // user sends the request again.
   export async function forgetUserController(request) {
     await command(new ForgetUser({ userUlid: request.params.ulid }));
     return new Response(null, { status: 204 });
   }
   ```

   `src/http/routes/api.js`, the import from `#/http/controllers/api/users.js`. Add `forgetUserController` to it. In the order of the recipes, the import is:

   ```js
   import {
     changeUserEmailController,
     changeUserNameController,
     forgetUserController,
     getUserController,
     listUsersController,
     registerUserController,
   } from '#/http/controllers/api/users.js';
   ```

   In `apiRoutes()`, after `router.get('/users/:ulid', getUserController);`:

   ```js
   router.delete('/users/:ulid', forgetUserController);
   ```

10. Add the route to the API table in `public/index.html` (D-78). Put the row after the row of `GET /api/users/:ulid`:

    ```html
    <tr>
      <td><code>DELETE /api/users/:ulid</code></td>
      <td>none</td>
      <td>
        204, or 202 after a consumer error. An unknown user gets 404. After the erasure,
        <code>PUT /api/users/:ulid/email</code> gets 410.
      </td>
    </tr>
    ```

11. Add the route to the section API of `README.md` (D-110). Put the row in the table after the row of `GET /api/users/:ulid`:

    ```md
    | `DELETE /api/users/:ulid` | path `ulid` | `ForgetUser` | 204 |
    ```

    Put this item before the item about a ULID in the path that is not valid:

    ```md
    - `DELETE /api/users/:ulid`: erases the personal data of the user (D-73). An unknown user gets status 404. After the erasure, `GET /api/users/:ulid` gets status 404, and `PUT /api/users/:ulid/email` gets status 410 (D-43). After a `ConsumerError`, the response gets status 202 with the body `{ ulid }`. Then send the request again (D-44, D-49).
    ```

    If the project has the workspaces of [Add a consumer](#add-a-consumer), add this sentence at the end of the item:

    ```md
    The workspace of the user stays, with the ULID of the user (D-73).
    ```

12. Add the tests of the route, of the consumer, and of the RPC method (D-86). After the erasure, the read model has no row of the user. Thus `GET /api/users/:ulid` gets status 404. A change of the user gets status 410, because `load()` throws an error with the code `AGGREGATE_FORGOTTEN` (D-43). The function `register()` is in step 8 of [Add a route](#add-a-route).

    `test/http/controllers/api/users.test.js`, before the test "lists the users in pages":

    ```js
    it('erases the data of a user', async () => {
      const userUlid = await register('a@example.com');

      const erased = await api('DELETE', `/users/${userUlid}`);
      const again = await api('DELETE', `/users/${userUlid}`);
      const read = await api('GET', `/users/${userUlid}`);
      const changed = await api('PUT', `/users/${userUlid}/email`, { email: 'b@example.com' });

      expect(erased.status).toBe(204);
      expect(again.status).toBe(204);
      expect(read.status).toBe(404);
      expect(changed.status).toBe(410);
    });

    it('returns status 404 for the erasure of an unknown user, and for a path ULID that is not valid', async () => {
      expect((await api('DELETE', `/users/${ulid()}`)).status).toBe(404);
      expect((await api('DELETE', '/users/not-a-ulid')).status).toBe(404);
    });
    ```

    `test/consumers/projections/UsersProjection.test.js`, at the end of `describe()`:

    ```js
    it('deletes the row of a forgotten user, and keeps the row of another aggregate type', async () => {
      const projection = new UsersProjection();
      const userUlid = ulid();
      const otherUlid = ulid();
      for (const aggregateUlid of [userUlid, otherUlid]) {
        await projection.handle(
          testEvent(new UserRegistered({ email: 'a@example.com' }), { aggregateUlid, version: 1 }),
        );
      }

      await projection.forget(userUlid, 'UserAggregateRoot');
      await projection.forget(otherUlid, 'OtherAggregateRoot');

      const readModel = env.USERS_READ_MODEL.getByName('global');
      expect(await readModel.getUser(userUlid)).toBeNull();
      expect(await readModel.getUser(otherUlid)).toEqual({
        ulid: otherUlid,
        email: 'a@example.com',
        name: null,
      });
    });
    ```

    If the project did not do [Add a column for a new state](#add-a-column-for-a-new-state), the read model has no column `name`. Then remove `name: null` from the expected row of this test.

    `test/read-models/UsersReadModel.test.js`, before the test "lists the users in pages, in ULID order":

    ```js
    it('deletes a user', async () => {
      const stub = newReadModel();
      const userUlid = ulid();
      await stub.addUser({ ulid: userUlid, email: 'a@example.com', version: 1 });

      await stub.deleteUser(userUlid);

      expect(await stub.getUser(userUlid)).toBeNull();
    });
    ```

13. Run `npx prettier --write` for each new or changed file (D-83, D-119).
14. Run `npm run check`.

These rules of durable-events also apply to personal data:

- Never put secrets in an event, for example passwords, password hashes, or tokens.
- Put as little personal data in events as possible.
- If `forget()` throws a `ConsumerError`, repair the consumer. Then call `forget()` again.

The storage of each instance keeps a history of 30 days. The instance can restore its storage to a time in this history (point-in-time recovery). Thus an erased payload stays in this history for 30 days.

### Guard against lost updates

Two end users can read the same aggregate, and then both send a change. The second change replaces the first change. The version check of `save()` does not stop this lost update.

This recipe uses the `ETag` and `If-Match` headers (D-73). The `GET` route gives the version in the `ETag` header. The end user sends this version in the `If-Match` header with each change.

A controller does not load an aggregate (D-21). Thus the `ETag` comes from the read model, and the command handler compares the versions (D-22). The example guards the API route `PUT /api/users/:ulid/email`.

This recipe needs the result of all recipes before it in the order list. If the project did not do some of these recipes, obey these rules:

- If the project did not do [Add a column for a new state](#add-a-column-for-a-new-state), remove `name` from steps 4, 9, 11, 12, and 13. Also remove the text about the name, for example `(the name can be <code>null</code>)` in step 13. In step 12, do not change the two tests of that recipe.
- If the project did not do [Erase personal data](#erase-personal-data), do not change the tests of that recipe. Steps 11 and 12 name these tests.
- If the project has no route `PUT /api/users/:ulid/name` of [Add a route](#add-a-route), do not add the third test of step 11.
- In step 12, always change the two tests of the kit.

1. This recipe adds two error codes (D-41): `PRECONDITION_FAILED` for status 412, and `PRECONDITION_REQUIRED` for status 428. Each of them is the property `code` of a plain Error, as the error code `NOT_FOUND` is. Add a case for each of the two error codes to the `switch` of `describeError()` in `src/http/router.js`. Add their statuses to `TITLES` in the same file (D-43). Then the problem response of the API router and the error page of the web router get the status.

   `src/http/router.js`, the object `TITLES`, with the statuses 412 and 428:

   ```js
   const TITLES = {
     202: 'Accepted',
     400: 'Bad Request',
     404: 'Not Found',
     409: 'Conflict',
     410: 'Gone',
     412: 'Precondition Failed',
     413: 'Content Too Large',
     428: 'Precondition Required',
     500: 'Internal Server Error',
   };
   ```

   In the `switch` of `describeError()`, change the comment of the error codes of the kit. Add the two cases after the case of `DOMAIN_RULE`:

   ```js
   // The four error codes of the kit (D-41). The detail is the text of the error.
   case 'NOT_FOUND':
     return { status: 404, code: 'NOT_FOUND', detail: error.message };
   case 'DOMAIN_RULE':
     return { status: 409, code: 'DOMAIN_RULE', detail: error.message };
   case 'PRECONDITION_FAILED':
     return { status: 412, code: 'PRECONDITION_FAILED', detail: error.message };
   case 'PRECONDITION_REQUIRED':
     return { status: 428, code: 'PRECONDITION_REQUIRED', detail: error.message };
   ```

   In `eslint.config.js`, add the two error codes to the list of error codes in the third selector of the rule `no-restricted-syntax` (D-84). Else ESLint refuses them:

   ```js
   selector:
     "CallExpression[callee.object.name='Object'][callee.property.name='assign'][arguments.0.type='NewExpression'] > ObjectExpression > Property[key.name='code'][value.type='Literal']:not([value.value=/^(NOT_FOUND|DOMAIN_RULE|PRECONDITION_FAILED|PRECONDITION_REQUIRED)$/])",
   ```

2. Add the two error codes to `docs/decisions.md` and to `README.md` (D-41, D-43, D-110):
   - In the first sentence of D-41 of `docs/decisions.md`, change the number of error codes from two to four. Also add the two new error codes to this sentence. Add the two items below after the item of `DOMAIN_RULE`, with the same indentation.
   - In the table of D-43 of `docs/decisions.md`, add the row of `PRECONDITION_FAILED` after the row of `AGGREGATE_FORGOTTEN`. Add the row of `PRECONDITION_REQUIRED` after the row of `PAYLOAD_TOO_LARGE`. Then the rows stay in the order of the status.
   - In the table of the section "Status of each error" of `README.md`, add the two rows in the same places.
   - Some other sentences give the number or the names of the error codes of the kit. To find them, search `docs/decisions.md` and `README.md` for `DOMAIN_RULE` and for `two error codes`. These sentences are in the term "Error code", in D-41, and in D-43 of `docs/decisions.md`, and in the list below the table of `README.md`. Change each of these sentences, so that it agrees with the four error codes. One of these sentences, in D-41, also gives the statuses 404 and 409. Add the statuses 412 and 428 to this sentence.
   - Run `npx prettier --write docs/decisions.md README.md`. Prettier aligns the columns of the tables.
   - Do not change the other decisions, for example the route table of D-45. Do not change the section History. `docs/decisions.md` records the kit (D-116).

   The items of D-41:

   ```md
   - `PRECONDITION_FAILED`: the version in the `If-Match` header is not the version of the resource (D-73). The response gets status 412.
   - `PRECONDITION_REQUIRED`: a request that changes the resource has no `If-Match` header (D-73). The response gets status 428.
   ```

   The two new rows of the two tables, with the header of the table of D-43:

   ```md
   | Error                   | Status | `code`                  |
   | ----------------------- | ------ | ----------------------- |
   | `PRECONDITION_FAILED`   | 412    | `PRECONDITION_FAILED`   |
   | `PRECONDITION_REQUIRED` | 428    | `PRECONDITION_REQUIRED` |
   ```

3. In the file of the controller, add a function that reads the version from the `If-Match` header. Do not export the function. A controller file can have a local function that is not an export (D-48). The kit has no helper file for the controllers. Without the header, the function throws an Error with the code `PRECONDITION_REQUIRED`. For a header that is not a version, the function throws an Error with the code `PRECONDITION_FAILED`. The rule for a weak `ETag` comes from the durable-events README, section "Lost updates".

   `src/http/controllers/api/users.js`, after the imports:

   ```js
   // Returns the version in the If-Match header (D-73). Without the header, this function throws an
   // Error with the code PRECONDITION_REQUIRED, and the response gets status 428. Cloudflare can make
   // an ETag weak, for example W/"3". The version is an exact number. Thus the weak form is also
   // correct here. This rule comes from the durable-events README, section "Lost updates". This
   // function is not an export. Only the controllers of this file use it (D-48).
   function ifMatchVersion(request) {
     const value = request.headers.get('If-Match');
     if (value === null) {
       throw Object.assign(new Error('The If-Match header is necessary.'), {
         code: 'PRECONDITION_REQUIRED',
       });
     }
     const match = /^(?:W\/)?"(\d+)"$/.exec(value);
     if (match === null) {
       throw Object.assign(new Error('The If-Match header does not match the resource.'), {
         code: 'PRECONDITION_FAILED',
       });
     }
     return Number(match[1]);
   }
   ```

4. Make the RPC method of the query return the version. A new property in a return value is compatible with the old code.

   `src/read-models/UsersReadModel.js`, the method `getUser()`. Replace the whole method:

   ```js
   // Returns one user and its version for GetUserHandler, or null for an unknown ULID. The version
   // is for the ETag header of GET /api/users/:ulid (D-73).
   /**
    * @param {string} ulid
    * @returns {(User & { version: number }) | null}
    */
   getUser(ulid) {
     const [user] = /** @type {(User & { version: number })[]} */ (
       this.ctx.storage.sql
         .exec('SELECT ulid, email, name, version FROM users WHERE ulid = ?', ulid)
         .toArray()
     );
     return user ?? null;
   }
   ```

5. Make sure that the projection writes the version of each event of the aggregate. If an event changes no column of the read model, write only its version with the version guard (D-56, D-73). Use the SQL of `putUserName()` without the column `name`. If the projection does not write the version of an event, the `ETag` is lower than the version of the aggregate. Then each change gets status 412. In the example, `addUser()` writes the version of each user event of the kit. `putUserName()` of [Add a column for a new state](#add-a-column-for-a-new-state) writes the version of the event of a name change: `UserNameChanged`, or `UserDisplayNameChanged` after [Change an event](#change-an-event).
6. If the project is in production, make a first change with only these parts:
   - the new return value of `getUser()` of step 4
   - the test changes of step 12
   - the controller below.

   The controller removes the version from the body. Thus the body of the response stays the same. Tell the person to deploy this change before the change that uses the version (D-91).

   `src/http/controllers/api/users.js`, the function `getUserController()` of the first change:

   ```js
   // Returns one user: GET /api/users/:ulid (D-45). The read model also returns the version. The
   // next change gives the version in the ETag header (D-73). The read model has no row for a path
   // value that is not a ULID. Thus the response gets status 404 (D-35).
   export async function getUserController(request) {
     const user = /** @type {Record<string, unknown>} */ (
       await query(new GetUser({ userUlid: request.params.ulid }))
     );
     delete user.version;
     return Response.json(user);
   }
   ```

7. Give the version to the message of the command (D-33).

   `src/commands/ChangeUserEmail.js`:

   ```js
   // The command to change the email address of a user. The controller validated the email address
   // (D-30). The controller did not examine userUlid. load() refuses a value that is not a ULID
   // (D-35). expectedVersion is the version in the If-Match header of the request (D-73).
   export default class ChangeUserEmail {
     /** @param {{ userUlid: string, email: string, expectedVersion: number }} fields */
     constructor({ userUlid, email, expectedVersion }) {
       this.userUlid = userUlid;
       this.email = email;
       this.expectedVersion = expectedVersion;
     }
   }
   ```

8. In the command handler, compare the version of the aggregate with the version of the message. Call the method of the aggregate. Then call `save()` in a separate statement (D-22, D-52). If `save()` throws a `ConcurrencyError`, throw an Error with the code `PRECONDITION_FAILED`. Then the response also gets status 412 (durable-events README, section "Lost updates"). Write the full `throw` statement in each of the two places. Do not add a function for it.

   `src/commands/ChangeUserEmailHandler.js`:

   ```js
   // Loads a user, calls changeEmail(), and calls save(). The user records UserEmailChanged (D-22). If
   // another request changed the user after the end user read it, the handler throws an Error with
   // the code PRECONDITION_FAILED (D-73).
   import { ConcurrencyError } from 'durable-events';
   import UserAggregateRoot from '#/aggregates/UserAggregateRoot.js';

   export default class ChangeUserEmailHandler {
     /** @param {import('./ChangeUserEmail.js').default} message */
     async handle({ userUlid, email, expectedVersion }) {
       const user = await UserAggregateRoot.load(userUlid);
       // Version 0: changeEmail() throws an Error with the code NOT_FOUND (D-52).
       if (user.version !== 0 && user.version !== expectedVersion) {
         throw Object.assign(new Error('The user changed. Read the user again.'), {
           code: 'PRECONDITION_FAILED',
         });
       }
       user.changeEmail(email);
       try {
         await user.save();
       } catch (error) {
         // Another request changed the user between load() and save() (D-73).
         if (error instanceof ConcurrencyError) {
           throw Object.assign(new Error('The user changed. Read the user again.'), {
             code: 'PRECONDITION_FAILED',
           });
         }
         throw error;
       }
     }
   }
   ```

9. In the controller of the `GET` route, give the `ETag` header. In the controller of the `PUT` route, read the `If-Match` header. Call `ifMatchVersion()` before you validate the body. Thus a request without the `If-Match` header gets status 428, also if its body or its path ULID is not valid. The response of the `PUT` route has no `ETag`, because a command returns nothing (D-29). Thus the end user reads the user again before the next change.

   `src/http/controllers/api/users.js`, the functions `changeUserEmailController()` and `getUserController()`:

   ```js
   // Changes the email address of a user: PUT /api/users/:ulid/email (D-45). The request must have the
   // If-Match header with the ETag of the user (D-73). The controller does not examine the path ULID.
   // load() refuses a value that is not a ULID, and the response gets status 404 (D-35).
   export async function changeUserEmailController(request) {
     const expectedVersion = ifMatchVersion(request);
     const body = z.object({ email: z.email() }).parse(await request.json().catch(() => null));
     await command(
       new ChangeUserEmail({ userUlid: request.params.ulid, email: body.email, expectedVersion }),
     );
     return new Response(null, { status: 204 });
   }
   ```

   ```js
   // Returns one user: GET /api/users/:ulid (D-45). The ETag header contains the version of the user
   // (D-73). The read model has no row for a path value that is not a ULID. Thus the response gets
   // status 404 (D-35).
   export async function getUserController(request) {
     const { version, ...user } =
       /** @type {{ ulid: string, email: string, name: string | null, version: number }} */ (
         await query(new GetUser({ userUlid: request.params.ulid }))
       );
     return Response.json(user, { headers: { ETag: `"${version}"` } });
   }
   ```

10. Add the tests of the problem responses (D-86). Each test uses a fake Error with the error code, as the kit tests of the error codes `NOT_FOUND` and `DOMAIN_RULE` do.

    `test/http/router.test.js`, in `describe('toProblem')`, before the test of `ConcurrencyError`:

    ```js
    it('returns status 412 PRECONDITION_FAILED for an Error with the code PRECONDITION_FAILED', async () => {
      const { status, body } = await problemOf(
        Object.assign(new Error('The user changed.'), { code: 'PRECONDITION_FAILED' }),
      );

      expect(status).toBe(412);
      expect(body.code).toBe('PRECONDITION_FAILED');
      expect(body.detail).toBe('The user changed.');
    });

    it('returns status 428 PRECONDITION_REQUIRED for an Error with the code PRECONDITION_REQUIRED', async () => {
      const { status, body } = await problemOf(
        Object.assign(new Error('No If-Match.'), { code: 'PRECONDITION_REQUIRED' }),
      );

      expect(status).toBe(428);
      expect(body.code).toBe('PRECONDITION_REQUIRED');
      expect(body.detail).toBe('No If-Match.');
    });
    ```

11. Change the route tests. Each `PUT` of the email address now sends the `If-Match` header. The function `register()` is in step 8 of [Add a route](#add-a-route).

    `test/http/controllers/api/users.test.js`, the function `api()`:

    ```js
    // Sends a request to the Worker, as an end user does (D-86).
    function api(method, path, body, headers = {}) {
      return exports.default.fetch(`https://example.com/api${path}`, {
        method,
        headers: { 'content-type': 'application/json', ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    }
    ```

    The test of the change, and two new tests after it:

    ```js
    it('changes the email address of a user', async () => {
      const userUlid = await register('a@example.com');
      const etag = (await api('GET', `/users/${userUlid}`)).headers.get('ETag');

      const changed = await api(
        'PUT',
        `/users/${userUlid}/email`,
        { email: 'b@example.com' },
        { 'If-Match': etag },
      );
      const read = await api('GET', `/users/${userUlid}`);

      expect(changed.status).toBe(204);
      expect(await read.json()).toEqual({ ulid: userUlid, email: 'b@example.com', name: null });
    });

    it('returns status 412 for an old ETag, and status 428 without If-Match', async () => {
      const userUlid = await register('a@example.com');
      const etag = (await api('GET', `/users/${userUlid}`)).headers.get('ETag');
      const ifMatch = { 'If-Match': etag };
      await api('PUT', `/users/${userUlid}/email`, { email: 'b@example.com' }, ifMatch);

      const old = await api('PUT', `/users/${userUlid}/email`, { email: 'c@example.com' }, ifMatch);
      const missing = await api('PUT', `/users/${userUlid}/email`, { email: 'c@example.com' });

      expect(etag).toBe('"1"');
      expect(old.status).toBe(412);
      expect(missing.status).toBe(428);
    });

    it('gives the version of the aggregate in the ETag, also after a change of the name', async () => {
      const userUlid = await register('a@example.com');
      await api('PUT', `/users/${userUlid}/name`, { name: 'Ada' });
      const etag = (await api('GET', `/users/${userUlid}`)).headers.get('ETag');

      const changed = await api(
        'PUT',
        `/users/${userUlid}/email`,
        { email: 'b@example.com' },
        { 'If-Match': etag },
      );

      expect(etag).toBe('"2"');
      expect(changed.status).toBe(204);
    });
    ```

    In the test "returns status 404 for a path ULID that is not valid, and for an unknown user", replace the two `expect()` calls of the `PUT` requests with this block. Without the header `If-Match`, the controller throws an Error with the code `PRECONDITION_REQUIRED` before the handler loads the user. Then each of the two requests gets status 428, not status 404:

    ```js
    for (const path of [`/users/${ulid()}/email`, '/users/not-a-ulid/email']) {
      const put = await api('PUT', path, { email: 'a@example.com' }, { 'If-Match': '"1"' });
      expect(put.status).toBe(404);
    }
    ```

    In the test "returns status 400 for a PUT body and a GET query string that are not valid", replace the `PUT` request with this request. Without the header `If-Match`, the controller throws an Error with the code `PRECONDITION_REQUIRED` before it validates the body:

    ```js
    const put = await api(
      'PUT',
      `/users/${ulid()}/email`,
      { email: 'not an email' },
      { 'If-Match': '"1"' },
    );
    ```

    In the test "returns status 400 for a PUT body that is not valid and a path value that is not a ULID", replace the request with this request, for the same reason:

    ```js
    const response = await api(
      'PUT',
      '/users/not-a-ulid/email',
      { email: 'not an email' },
      { 'If-Match': '"1"' },
    );
    ```

    In the test "returns status 400 for a PUT body that is not JSON", replace the request with this request, for the same reason:

    ```js
    const response = await exports.default.fetch(`https://example.com/api/users/${ulid()}/email`, {
      method: 'PUT',
      headers: { 'If-Match': '"1"' },
      body: 'not JSON',
    });
    ```

    In the test "erases the data of a user" of [Erase personal data](#erase-personal-data), replace the `PUT` request with this request. Without the header `If-Match`, the controller throws an Error with the code `PRECONDITION_REQUIRED` before the handler loads the user. With the header, `load()` throws an error with the code `AGGREGATE_FORGOTTEN`, and the response gets status 410 (D-43):

    ```js
    const changed = await api(
      'PUT',
      `/users/${userUlid}/email`,
      { email: 'b@example.com' },
      { 'If-Match': '"1"' },
    );
    ```

12. Add the version to each expected result of `getUser()` in the tests. Change these tests. In each item, the first test is a test of the kit:
    - `test/read-models/UsersReadModel.test.js`: "keeps the row of the higher version" (`version: 2`), and "writes the name of a user, and keeps the name of the higher version" (`version: 3`) of [Add a column for a new state](#add-a-column-for-a-new-state).
    - `test/consumers/projections/UsersProjection.test.js`: "keeps the newer email address if an older event comes again" (`version: 2`), "keeps the newer name if the same event or an older event comes again" (`version: 3`), and "deletes the row of a forgotten user, and keeps the row of another aggregate type" (`version: 1`) of [Erase personal data](#erase-personal-data).

    For example, in `test/consumers/projections/UsersProjection.test.js`:

    ```js
    expect(user).toEqual({ ulid: aggregateUlid, email: 'b@example.com', name: null, version: 2 });
    ```

13. Describe the `ETag` and `If-Match` headers in `public/index.html` and in the section API of `README.md` (D-78, D-110).

    `public/index.html`, the cells of the row `PUT /api/users/:ulid/email` after the first cell:

    ```html
    <td>
      <code>{ "email": "..." }</code>, and the header <code>If-Match</code> with the
      <code>ETag</code> of the user
    </td>
    <td>204. Without <code>If-Match</code>: 428. For an old <code>ETag</code>: 412.</td>
    ```

    The last cell of the row `GET /api/users/:ulid`:

    ```html
    <td>
      200 <code>{ "ulid": "...", "email": "...", "name": "..." }</code> (the name can be
      <code>null</code>), and the header <code>ETag</code>
    </td>
    ```

    `README.md`, section API, the two rows in the table:

    ```md
    | `PUT /api/users/:ulid/email` | path `ulid`, body `{ email }`, header `If-Match` | `ChangeUserEmail` | 204 |
    ```

    ```md
    | `GET /api/users/:ulid` | path `ulid` | `GetUser` | 200 `{ ulid, email, name }`, header `ETag` |
    ```

    After the item about `name` in the list below the table. If the list has no item about `name`, put the new item after the item of `GET /api/users`:

    ```md
    - `PUT /api/users/:ulid/email`: the request must have the header `If-Match` with the `ETag` of `GET /api/users/:ulid` (D-73). Without `If-Match`, the response gets status 428, also if the body or the ULID in the path is not valid. If another request changed the user after the read, the response gets status 412. An `If-Match` header that is not a version, for example `If-Match: bad`, also gets status 412. The response has no `ETag`. Thus read the user again before the next change.
    ```

    `README.md`, section Architecture, the last line of the flow `GET /api/users/:ulid`:

    ```text
      -> 200 { "ulid": "...", "email": "...", "name": "..." }, header ETag: "<version>"
    ```

    `README.md`, section Quick start, step 5. A new user has the version 1. Thus its `ETag` is `"1"`:

    ````md
    5. Change the email address of the user. The header `If-Match` contains the `ETag` of the user (D-73):

       ```sh
       curl -i -X PUT http://localhost:5173/api/users/01KBY8Z3J5R7T9VWXYZ0123456/email \
         -H 'content-type: application/json' \
         -H 'If-Match: "1"' \
         -d '{"email":"b@example.com"}'
       ```

       The response gets status 204 and has no body.
    ````

    `README.md`, section Quick start, the last sentence of step 6:

    ```md
    The response gets status 200, the header `ETag: "2"`, and the body `{"ulid":"01KBY8Z3J5R7T9VWXYZ0123456","email":"b@example.com","name":null}`.
    ```

14. Run `npx prettier --write` for each new or changed file (D-83, D-119).
15. Run `npm run check`.

A read model can contain old data after a response with a 2xx status (D-24). Then the `ETag` is old, and the next change gets status 412. The end user reads the resource again.

### Remove the example

A project removes the example before it adds its own features. The example is the users feature, with its API routes and its web route (D-45, D-52). The recipe obeys the rules for the cron trigger and for empty glob outputs (D-79, D-122).

1. Do not change `docs/decisions.md`. It records the kit. It also records the decisions of the example (D-116). See [Read first](#read-first).
2. Remove the files of the example:
   - all files in `src/commands/`, `src/queries/`, `src/aggregates/`, `src/events/`, `src/consumers/projections/`, `src/consumers/reactors/`, and `src/read-models/`
   - the folder `src/http/controllers/`, with `api/users.js` and `web/users.js`
   - the folder `src/http/routes/`, with `api.js` and `web.js`. A routes function without routes does not use its parameter `router`. Then ESLint fails with the rule `no-unused-vars` (D-83).
   - `test/aggregates/`, `test/consumers/`, `test/read-models/`, `test/http/controllers/`, and `test/index.test.js`.
3. Keep `src/lib/`, `src/middleware/`, `src/http/router.js`, `test/setup.js`, `test/http/router.test.js`, and `test/lib/html.test.js`. `src/lib/` contains only the HTML helpers, in `src/lib/html.js` (D-121, D-128). Also keep the entry `"#/*": "./src/*"` of the field `imports` of `package.json` (D-127).
4. If the project keeps no pair of a kind, remove the option of that kind from `Zeg()` (D-122). Zeg stops the Worker for a glob output with no files.
5. If the project keeps no consumer, remove the cron trigger and `scheduled()` (D-79). Step 2 removes the cron test. If the project keeps the cron trigger, add the cron test of step 10 of [Add a consumer](#add-a-consumer) (D-86).
6. Remove the export of `UsersReadModel` from the Worker entry (D-61). Keep the two patterns of the consumer glob (D-123). A glob output with no files gives no consumer to durable-events.

   `src/index.js`, without pairs and without consumers:

   ```js
   // The Worker entry (D-120). It calls Zeg() and setupDurableEvents(), exports the Durable Object
   // classes, and handles the requests.
   import { Zeg } from '@otar/zeg';
   import { setupDurableEvents } from 'durable-events';
   import { router } from '#/http/router.js';
   import { background } from '#/middleware/background.js';
   import { logDispatch } from '#/middleware/logDispatch.js';
   import { traceDispatch } from '#/middleware/traceDispatch.js';

   // The project has no pairs now. Zeg stops the Worker for a glob output with no files (D-122). When
   // the project gets the first pair of a kind, add the option of that kind again.
   Zeg({
     middleware: [logDispatch, background, traceDispatch],
   });

   // durable-events needs the default export of each file (fact 3 of docs/decisions.md). The library
   // sorts the paths of the consumers. Thus each projection runs before each reactor (D-124).
   setupDurableEvents({
     events: import.meta.glob('./events/*.js', { eager: true, import: 'default' }),
     consumers: import.meta.glob(['./consumers/projections/*.js', './consumers/reactors/*.js'], {
       eager: true,
       import: 'default',
     }),
   });

   export { EventStore } from 'durable-events';

   export default {
     fetch(request) {
       return router.fetch(request);
     },
   };
   ```

7. In `src/http/router.js`, remove the imports of `apiRoutes` and `webRoutes`. Remove the calls `apiRoutes(apiRouter);` and `webRoutes(webRouter);` (D-40, D-47). Keep the API router, the web router, and the main router, with their options `catch` and `finally` (D-40). Then each path under `/api` still gets a 404 problem response, and each other path still gets a 404 error page.

   `src/http/router.js`, the first comment and the imports:

   ```js
   // The configuration of the routers (D-40). This file contains no route. Add the API routes to
   // routes/api.js, and the web routes to routes/web.js (D-47).
   import { ConcurrencyError, ConsumerError } from 'durable-events';
   import { Router } from 'itty-router';
   import { ZodError } from 'zod';
   import { html, htmlPage } from '#/lib/html.js';
   ```

   The routers at the end of the file. Keep the other parts of the file:

   ```js
   // The API router: the routes under /api. Each error gets a problem response. A ConsumerError gets
   // status 202 with the body { ulid } (D-40, D-44).
   const apiRouter = Router({
     base: '/api',
     catch: toProblem,
     // Router has no default 404. Without this function, the main router tries the web router.
     finally: [(response) => response ?? notFound()],
   });

   // The web router: each other path. Each error gets an error page. A ConsumerError gets a page of
   // the same form with status 202 (D-40, D-44). A file in public/ comes before the Worker. Thus the
   // web router gets only the paths that match no file (D-78).
   const webRouter = Router({
     catch: toErrorPage,
     // Router has no default 404. Without this function, the response gets status 500.
     finally: [(response) => response ?? notFoundPage()],
   });

   // The main router. It sends each request under /api to the API router, and each other request to
   // the web router (D-40). The pattern /api/* also matches the path /api.
   export const router = Router();
   router.all('/api/*', apiRouter.fetch);
   router.all('*', webRouter.fetch);
   ```

8. In `wrangler.jsonc`, remove the block `triggers` and its comment. Remove the binding `USERS_READ_MODEL` (D-61, D-79).
9. If you do not know if the project deployed `UsersReadModel`, ask the person (D-91). If the project deployed `UsersReadModel` before, replace its entry in `exports` with `"UsersReadModel": { "type": "durable-object", "state": "deleted" }`. The schema of Wrangler 4.171.0 calls this entry a tombstone that retires the namespace of a removed class.
10. If the project did not deploy `UsersReadModel`, remove its entry in `exports` (D-61).

    `wrangler.jsonc`, the blocks `durable_objects` and `exports` for a project that did not deploy `UsersReadModel`:

    ```jsonc
    "durable_objects": {
      "bindings": [{ "name": "EVENT_STORE", "class_name": "EventStore" }],
    },
    // Each Durable Object class of the Worker (D-61). Add a new class here, in "bindings", and as an export of src/index.js.
    "exports": {
      "EventStore": { "type": "durable-object", "storage": "sqlite" },
    },
    ```

11. Run `npx prettier --write wrangler.jsonc`. Then run `npx wrangler types` (D-81).
12. Keep at least one test file (D-85). Without a test file, `vitest run` prints "No test files found, exiting with code 1", and the check script fails.
13. Keep `test/http/router.test.js` and `test/lib/html.test.js`. They do a test of `src/http/router.js` and of `src/lib/html.js`. They do not use the example (D-86).
14. Remove the rows of the example routes from `public/index.html` (D-78). Keep the header of the table. If the table has no rows, keep an empty `tbody`. In the first paragraph, remove the sentence `The example also has a web page.`
15. Change each place of `README.md` that names a removed file, folder, class, binding, controller, or route (D-110, D-116). If step 5 removed `scheduled()`, also change each place that names `scheduled()`. These places are in:
    - the introduction
    - the sections Quick start, Architecture, Folder layout, and API
    - the sections Admin calls, Enable traces, and Staging environment.

    If the project has a file, folder, class, binding, controller, or route of the same kind, use its name. Else remove the name. If the text has no meaning without the name, remove its sentence, list item, table row, or step. In the section Quick start, this removes steps 4 to 7, and the last sentence of the paragraph after them. In the section API, this removes the sentence that names the routes `POST /api/users` and `PUT /api/users/:ulid/email` in the item about the two meanings of status 202.

    Some places describe the example, but do not name a removed file, folder, class, binding, controller, or route. Change these places (D-110, D-116):

    - In the introduction, remove the words `the example, ` and the sentence `The example is the users feature (D-45).` Replace the sentence `The section [API](#api) gives its routes.` with `The section [API](#api) gives the routes.`
    - In the section Architecture, replace the flow of the example with the flow of a route of the project. If the project has no route, remove the flow and the sentence before it.
    - If step 5 removed the cron trigger, remove the words ` or the cron trigger` in the section Architecture. In the section Staging environment, at the end of step 1, replace `` `exports`, `triggers`, and `observability` `` with `` `exports` and `observability` ``.
    - In the section API, replace `The example has these routes (D-45):` with `The project has these routes:`.
    - In the section Admin calls, remove the sentence `Thus a replay does not send the welcome emails again (D-57).` In the code block of `skip()`, remove the sentence `In the example, each aggregate is a user.`
    - Remove the section Limits of the example. It describes only the example.

    Keep the other text. Examples are the items about a path ULID, about a consumer error, and about the two headers of an HTML page in the section API. This text is true for each project.

16. In a code block of `README.md`, replace each removed class with a class of the same kind from the project. If the project has no class of that kind, remove the lines that use the removed class. Then remove each line that makes a value that only the removed lines use. An example is `const userUlid = ...` in the code block of `redeliver()`. If the `if` block of `skip()` then contains only a comment, remove the `if` block.
17. If the API table of `README.md` has no rows, keep its header row.
18. Do not change the section [Jobs of the libraries](#jobs-of-the-libraries) of this file. Its flow shows the example as a pattern, as the recipes do (D-116).
19. Run `npx prettier --write` for each changed file (D-83, D-119).
20. Run `npm run check`.

After this recipe, the check script runs two test files: `test/http/router.test.js` and `test/lib/html.test.js`. To add the first feature, do the recipes [Add an event](#add-an-event), [Add a command](#add-a-command), and [Add a route](#add-a-route). These recipes change the aggregate `UserAggregateRoot` of the example. For the first aggregate of the project, use the full files of [Add a consumer](#add-a-consumer). These files are `WorkspaceAggregateRoot` in step 3 and its test in step 7. For a command and a route that make a new aggregate, use [Create an aggregate](#create-an-aggregate) and [Create an aggregate with a route](#create-an-aggregate-with-a-route).

When the project gets the first pair of a kind, add the option of that kind to `Zeg()` again (D-122). Give only the options of the kinds that have a pair. Also replace the comment above `Zeg()` with the comment of the kit (fact 3 of `docs/decisions.md`, D-123):

```js
// Zeg needs the glob output without the option "import" (fact 3 of docs/decisions.md). The glob
// patterns stay relative. They do not use the import aliases (D-123, D-127).
Zeg({
  commands: import.meta.glob('./commands/*.js', { eager: true }),
  queries: import.meta.glob('./queries/*.js', { eager: true }),
  middleware: [logDispatch, background, traceDispatch],
});
```

When the project gets the first API route, make the file `src/http/routes/api.js` again, with the function `apiRoutes()` (D-40, D-47). Then add its import and its call to `src/http/router.js`. The example is the create route of [Create an aggregate with a route](#create-an-aggregate-with-a-route). For each other API route, do [Add a route](#add-a-route).

`src/http/routes/api.js`:

```js
// The API routes (D-40, D-47). router.js calls this function with the API router, which has the
// base path /api. If two routes can match the same path, register the route with the fixed path
// first (D-47).
import { registerUserController } from '#/http/controllers/api/users.js';

/** @param {import('itty-router').RouterType} router */
export function apiRoutes(router) {
  router.post('/users', registerUserController);
}
```

`src/http/router.js`, after the imports of the packages. The import aliases are in alphabetical order (D-127):

```js
import { apiRoutes } from '#/http/routes/api.js';
```

After the block of `apiRouter`:

```js
apiRoutes(apiRouter);
```

When the project gets the first web route, make the file `src/http/routes/web.js` again, with the function `webRoutes()` (D-40, D-47). Then add its import and its call to `src/http/router.js`. The example is the web route of [Add a web route](#add-a-web-route).

`src/http/routes/web.js`:

```js
// The web routes: the paths outside /api (D-40, D-47). router.js calls this function with the web
// router. A file in public/ comes before the Worker. Thus a web route cannot use the path of a file
// in public/, for example / (D-45, D-78).
import { getUserController } from '#/http/controllers/web/users.js';

/** @param {import('itty-router').RouterType} router */
export function webRoutes(router) {
  router.get('/users/:ulid', getUserController);
}
```

`src/http/router.js`, before the import of `#/lib/html.js` (D-127):

```js
import { webRoutes } from '#/http/routes/web.js';
```

After the block of `webRouter`:

```js
webRoutes(webRouter);
```

When the project makes `src/http/routes/` again, add the text of the kit about the routes and the controllers to `README.md` again (D-110). Give only the files and the folders that the project has.

`README.md`, section Architecture, at the end of the item that starts with `A route is an HTTP method`:

```md
`src/http/routes/api.js` contains the list of the API routes. `src/http/routes/web.js` contains the list of the web routes.
```

At the end of the item that starts with `A controller validates the input`:

```md
The API controllers are in `src/http/controllers/api/`, and the web controllers are in `src/http/controllers/web/`.
```

In the section Folder layout, after the line of `router.js`:

```text
    routes/           api.js and web.js: the lists of the routes
    controllers/      api/ and web/: the controllers of each aggregate type
```

When the project gets the first route, add a flow of this route to the section Architecture of `README.md` (D-110). Put the flow after the list of the HTTP layer, before the paragraph that starts with `Usually, the consumers run after`. Put this sentence before the flow:

```md
The flow of a request in the project (D-27):
```

Give the flow the form of the flow in [Jobs of the libraries](#jobs-of-the-libraries) of this file (D-27). Use the names of the project. For a write route, also show the consumers that run in the same request.

The rules, the recipes, and the flow in [Jobs of the libraries](#jobs-of-the-libraries) of this file use the names of the example as patterns. Do not change these names (D-116).

## Rules for both groups

These rules are for coding agents and for people (D-04). `README.md` links to this section and to the three recipes that it names.

#### Event store instances

CAUTION: Before the first deploy to production, select the event store instances (D-55). durable-events does not move stored events. After a change, the stored aggregates look empty.

- All aggregates use the default event store instance `'global'` (D-55).
- The kit sets no `jurisdiction` and no `locationHint` (D-55).
- Before the first deploy to production, select the instance of each aggregate, the `jurisdiction`, and the `locationHint`.
- After the first deploy to production, do not change the instances, the `jurisdiction`, or the `store` of `setupDurableEvents()`.

#### Rollbacks

CAUTION: Do not roll back past a deploy that stored new events (D-91). The old code cannot load these events. ([README][de-deploy], [GitHub][de-deploy-gh])

- A new event is an event of a new class, with a new class name, or with a new version of its class.
- If the project is in production and a change stores new events, tell the person this rule. See [Change an event](#change-an-event).

#### Recipes for both groups

- To erase the personal data of an end user, use `forget()`. See [Erase personal data](#erase-personal-data) (D-73).
- To change the fields or the name of an event class, use an upcaster and `formerNames`. See [Change an event](#change-an-event) (D-73).
- To stop lost updates, use the `ETag` and `If-Match` headers. See [Guard against lost updates](#guard-against-lost-updates) (D-73).

## Forbidden

Never do these actions:

- Never import from `zod/*`, for example `zod/mini` (D-32, D-84).
- Never import a file with `../` (D-127).
- Never import a file with the form `./folder/file.js`. Use the import alias (D-127).
- Never install or use `@cloudflare/vitest-pool-workers` (D-16, D-84).
- Never write a subclass of `EventStore` (D-54).
- Never call `command()` or `query()` in a handler or in a Durable Object class (D-25).
- Never dispatch a background command in a consumer (D-59, D-71).
- Never change, move, or remove a deployed migration (D-64).
- Never sort the object keys in the object literal of the migrations (D-83).
- Never minify the build. Never remove `keepNames` from `vite.config.js` (D-76).
- Never keep request data in a module-level variable (D-26).
- Never give a value of an end user to `raw()` (D-128).
- Never put a helper file in `src/commands/` or in `src/queries/` (D-121).
- Never use `vi.resetModules()` in a test (D-89).
- Never edit `worker-configuration.d.ts` by hand (D-81).

## Library digest

This digest gives the library rules that apply to the kit (D-113). Each rule links to the README in `node_modules/` and to the docs on GitHub at the pinned commit (D-10).

The packages do not ship their `docs/` folders. For a rule from a `docs/` file, the README link goes to the nearest section of the README.

### Zeg

Zeg dispatches each write as a command and each read as a query (D-20). The kit pins commit `f9a61454e9d61e33f7edf32a3961ef0e92c178af` (D-10).

#### Files and pairs

- Make sure that each file that a glob finds is part of a pair. Else `Zeg()` throws `INVALID_CONFIG`, and the Worker does not start (D-121). ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Give a handler file the name of its message file, plus `Handler`. The names are case-sensitive. ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Put a message file and its handler file in the same folder and in the same glob output. ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Make the default export of each file a class. Zeg reads only the default export. ([README][zeg-opinions], [GitHub][zeg-opinions-gh])

#### Handlers

- Do not give a handler class constructor parameters. Zeg makes a new handler instance for each dispatch, with no arguments. ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Zeg gives no context to a handler. If a handler needs `env` or `waitUntil`, import them from `'cloudflare:workers'` (D-26). ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Do not call `command()` or `query()` in a handler. Zeg permits it, but the kit forbids it (D-25). ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Do not return `undefined` from a query handler. Else `query()` rejects with `UNDEFINED_RESULT`. A query handler can return `null`. ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Return nothing from a command handler. `command()` resolves to `undefined` (D-29). ([README][zeg-opinions], [GitHub][zeg-opinions-gh])

#### Messages

- Make each message with `new` and its class. Zeg rejects a plain object, an array, and a primitive (D-33). ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Zeg does not freeze, copy, or change the message. ([README][zeg-rules], [GitHub][zeg-rules-gh])
- Give a subclass of a message class its own pair. A subclass is a different class. ([README][zeg-rules], [GitHub][zeg-rules-gh])

#### Zeg() and middleware

- Each `Zeg()` call replaces all pairs and all middleware functions (D-89). ([README][zeg-api], [GitHub][zeg-api-gh])
- `Zeg()` runs when the Worker starts. An `INVALID_CONFIG` error stops the Worker, and `vite dev` does not start. ([README][zeg-errors], [GitHub][zeg-errors-gh])
- The first middleware function in the array is the outermost. ([README][zeg-middleware], [GitHub][zeg-middleware-gh])
- In a middleware function, call `next()` one time only. A second call rejects with `NEXT_CALLED_TWICE`. ([README][zeg-middleware], [GitHub][zeg-middleware-gh])
- Put the middleware files outside the glob folders (D-70). ([README][zeg-middleware], [GitHub][zeg-middleware-gh])
- A command with `static background = true` runs in the background, and the caller does not wait (D-71). ([README][zeg-middleware], [GitHub][zeg-background-gh])

#### Types, errors, and tests

- In JavaScript, the result type of `query()` is `unknown`. Give the result a JSDoc `@type` cast. ([README][zeg-types], [GitHub][zeg-types-gh])
- `ZegError` has the properties `name`, `code`, and `message`. `toProblem()` and `toErrorPage()` give it status 500 (D-43). ([README][zeg-errors], [GitHub][zeg-errors-gh])
- To replace a handler in a test, call `Zeg()` with a hand-written glob output (D-89). `test/consumers/reactors/WelcomeEmailReactor.test.js` is the example. ([README][zeg-why], [GitHub][zeg-fake-handler-gh])

### durable-events

durable-events keeps the events of the aggregates, and delivers new events to the consumers (D-20). The kit pins commit `62cafa893557997d0c26458bb09c5047ac109536` (D-10).

#### Events

- Use only JSON values in a payload: strings, finite numbers, booleans, `null`, arrays, and plain objects. For a date, use an ISO 8601 string. ([README][de-events], [GitHub][de-events-gh])
- Do not use private fields, symbol keys, or properties that are not enumerable in an event. ([README][de-events], [GitHub][de-events-gh])
- Record an event object only one time. Make a new event object with `new` for each `recordThat()`. ([README][de-events], [GitHub][de-events-gh])
- The library does not run the constructor for a stored event (D-51). ([README][de-events], [GitHub][de-events-gh])
- The payload and the metadata of one event must be 1,900,000 bytes or less together. Else `recordThat()` throws `PAYLOAD_TOO_LARGE` (D-43). ([README][de-limits], [GitHub][de-limits-gh])

#### Change an event

- Add a new upcaster only at the end of `static upcasters`. Do not remove or reorder an upcaster. ([README][de-change], [GitHub][de-change-gh])
- Make an upcaster synchronous. Make it return a plain object with JSON values. Put `...payload` last. ([README][de-change], [GitHub][de-change-gh])
- If you rename an event class, add the old name to `static formerNames`. An aggregate class also accepts `static formerNames`. ([README][de-change], [GitHub][de-change-gh])
- For a value of the old events, use an upcaster. A default value in the constructor does not apply to old events. ([README][de-change], [GitHub][de-change-gh])
- If the project is in production, make one change with only the new event class. Tell the person to deploy this change before the change that records the event (D-91). Old code throws `UNKNOWN_EVENT` for an event that it cannot read. ([README][de-deploy], [GitHub][de-deploy-gh])
- Old code cannot read an event of a new class, with a new class name, or with a new version of its class. Do not roll back past a deploy that stored such an event. ([README][de-deploy], [GitHub][de-deploy-gh])

#### Aggregates

- Make an aggregate with `load()` or `start()`, not with `new`. The constructor of an aggregate must not need arguments. ([README][de-aggregates], [GitHub][de-aggregates-gh])
- `load()` of an unknown ULID returns an empty aggregate with version 0. ([README][de-aggregates], [GitHub][de-aggregates-gh])
- If `applyEvents()` throws an error in `recordThat()`, load the aggregate again. The state of the aggregate is not correct. ([README][de-aggregates], [GitHub][de-aggregates-gh])
- Before you call `save()` again on the same aggregate, wait for the first `save()`. ([README][de-aggregates], [GitHub][de-aggregates-gh])
- Keep each aggregate small. The library has no snapshots, and `load()` applies all events. ([README][de-limits], [GitHub][de-limits-gh])

#### Consumers and delivery

- Do not keep the state of a request in a consumer. `setupDurableEvents()` makes one instance of each consumer. ([README][de-consumers], [GitHub][de-consumers-gh])
- Make each consumer safe to run again for the same event. The library delivers each event at least one time. ([README][de-delivery], [GitHub][de-delivery-gh])
- Do not make a consumer depend on the order of the calls. A consumer can get an older event after a newer event. ([README][de-consumers], [GitHub][de-consumers-gh])
- The library sorts the paths of the consumers by character code. The README puts numbers in the file names for the order. The kit uses the folders `projections/` and `reactors/` for the order, and no numbers (D-124). ([README][de-consumers], [GitHub][de-consumers-gh])
- In a consumer for an outside effect, do not read a read model that an earlier consumer writes. Use the payload of the event. ([README][de-consumers], [GitHub][de-consumers-gh])
- Give each consumer its own class name. Error messages name a consumer by its class name. ([README][de-consumers], [GitHub][de-consumers-gh])
- After a `ConsumerError` from `save()`, do not run the command again. The event store contains the events (D-44). ([README][de-errors], [GitHub][de-errors-gh])
- Make sure that each delivery round takes less than 60 seconds. A longer round can lose the order of the events. ([README][de-after-error], [GitHub][de-after-error-gh])

#### Retries and duplicates

- If a reactor makes a new aggregate, give the new aggregate the ULID of the event (D-59). ([README][de-reactor], [GitHub][de-reactor-gh])
- In the handler of the follow-up command, return after a `ConcurrencyError` or an error with the code `AGGREGATE_FORGOTTEN` (D-59). ([README][de-reactor], [GitHub][de-reactor-gh])
- In the reactor, catch a `ConsumerError` of the new aggregate (D-59). Write `error.toJSON()` to the log (D-72). ([README][de-reactor], [GitHub][de-reactor-gh])
- The kit has no protection against a repeated create request (D-36). The pattern of the README needs the ULID of the new aggregate from the end user. If a project needs this protection, ask the person (D-34, D-36). ([README][de-create], [GitHub][de-create-gh])
- To stop lost updates, use the `ETag` and `If-Match` headers (D-73). ([README][de-lost], [GitHub][de-lost-gh])

#### Personal data and forget()

- Never put secrets in an event. Put as little personal data in events as possible. ([README][de-personal], [GitHub][de-personal-gh])
- After `forget()`, `load()` and `save()` of the ULID throw `AGGREGATE_FORGOTTEN` (D-43). ([README][de-personal], [GitHub][de-personal-gh])
- In `forget()` of a consumer, erase only the data of the aggregate type of the consumer. ([README][de-consumers], [GitHub][de-consumers-gh])
- If `forget()` throws a `ConsumerError`, repair the consumer. Then call `forget()` again. ([README][de-personal], [GitHub][de-personal-gh])

#### Event store instances and errors

- Before the first deploy to production, select the event store instances, the `jurisdiction`, and the `locationHint` (D-55). ([README][de-instances], [GitHub][de-instances-gh])
- Call `setupDurableEvents()` one time, at the start of the module (D-126). ([README][de-instances], [GitHub][de-instances-gh])
- Use the `code` of an error, or `instanceof` for `ConcurrencyError` and `ConsumerError` (D-43). ([README][de-errors], [GitHub][de-errors-gh])
- The README uses `isUlid()` before `load()` for a ULID from a request. The kit does not call `isUlid()` before `load()`. `load()` throws `INVALID_ULID`, and the response gets status 404 (D-35, D-43). The part [Routes](#routes) of the checklist gives the one exception. ([README][de-errors], [GitHub][de-errors-gh])
- If the Worker does not start because the build tool changed the class names, set `keepNames` (D-76). ([README][de-errors], [GitHub][de-errors-gh])
- `redeliver()` throws a `USAGE` error if `setupDurableEvents()` got no consumers (D-79). ([README][de-redeliver], [GitHub][de-redeliver-gh])
- `replay()` does not run a consumer with `static replay = false`. ([README][de-replay], [GitHub][de-replay-gh])
- If a read model is empty and live deliveries continue, `replay()` can lose an event that changes only a part of a row. ([README][de-replay-live], [GitHub][de-replay-live-gh])

#### Tests

- In an aggregate test, use `fromHistory()`. An aggregate from `fromHistory()` cannot save (D-86). ([README][de-test-aggregates], [GitHub][de-test-aggregates-gh])
- In a consumer test, use `testEvent()`. Use `testEvent()` only in tests (D-86). ([README][de-test-consumers], [GitHub][de-test-consumers-gh])

### durable-migrations

durable-migrations runs the migrations of each read-model class (D-20). The kit pins commit `46b6820d127bb3f5f4c358eb9e130e0861d29b81` (D-10).

#### Rules

These are all rules of the section Rules of the README (D-64):

1. Add a new migration only at the end of the list. After a person deploys a migration, do not change, move, or remove it. To correct an error, add a new migration. ([README][dm-rules], [GitHub][dm-rules-gh])
2. Give each migration a name that no other migration has. For two keys with the same name, JavaScript keeps only the last value. ([README][dm-rules], [GitHub][dm-rules-gh])
3. Do not use a name that contains only digits, for example `42`. Do not use the name `__proto__`. ([README][dm-rules], [GitHub][dm-rules-gh])
4. Keep all migrations in one object literal. Do not use `import * as`, spread syntax (`...`), or `Object.assign()`. Do not sort the keys. The README also says: import the list by its name. The kit has no import of the list. The kit gives the object literal to `runMigrations()`, in the constructor (D-64). ([README][dm-rules], [GitHub][dm-rules-gh])
5. Do not put a comment or an extra semicolon after the last statement of a migration. ([README][dm-rules], [GitHub][dm-rules-gh])
6. Do not use `BEGIN`, `COMMIT`, `ROLLBACK`, or `SAVEPOINT`. The runner controls the transaction. ([README][dm-rules], [GitHub][dm-rules-gh])
7. Make sure that all new migrations complete in less than 30 seconds. This is the time limit of `blockConcurrencyWhile()` and the default CPU time limit. If you set a lower `limits.cpu_ms`, use that value. Local tests do not stop a slow migration. ([README][dm-rules], [GitHub][dm-rules-gh])
8. Do not catch the error of the runner in the callback of `blockConcurrencyWhile()`. If you catch it, throw it again (D-63). ([README][dm-rules], [GitHub][dm-rules-gh])
9. Make each migration compatible with the old code that you can roll back to. ([README][dm-rules], [GitHub][dm-compatible-gh])
10. Before a person deploys the new migrations, do a test of them on an instance that has the old schema. See [Add a migration](#add-a-migration). The linked page of the library shows a test that imports the list. The test of the recipe uses the constant `deployedMigrations` of the test file (D-64). ([README][dm-rules], [GitHub][dm-old-schema-gh])

#### Schema compatible with old code

- These changes are safe in one deploy ([README][dm-rules], [GitHub][dm-compatible-gh]):
  - a new table
  - an index that is not `UNIQUE`
  - a new column that accepts `NULL` or has a `DEFAULT`.
- A new column is safe only if the old `INSERT` statements give the names of their columns. ([README][dm-rules], [GitHub][dm-compatible-gh])
- If the project is in production, make two changes for each of these schema changes ([README][dm-rules], [GitHub][dm-compatible-gh]):
  - a rename or a drop of a column or a table that the old code uses
  - a `UNIQUE` index on a column that the old code writes
  - a new constraint that the writes of the old code break, for example `NOT NULL` without `DEFAULT`.
- In the first of the two changes, change the code so that it also operates with the new schema. Tell the person to deploy the first change before the second change (D-91). ([README][dm-rules], [GitHub][dm-compatible-gh])
- If a deployed migration is not compatible with the old code, make a correction. Tell the person to deploy the correction, not to roll back (D-91). ([README][dm-rules], [GitHub][dm-compatible-gh])
- Do not change the table `_migrations`. Do not change the schema by hand. ([README][dm-rules], [GitHub][dm-all-rules-gh])

#### RPC methods during a deploy

During a deploy, the old code and the new code run at the same time. These rules apply to the RPC methods of a read-model class:

- Do not change the arguments of a method that exists. You can add an optional argument at the end. ([README][dm-guides], [GitHub][dm-methods-gh])
- Do not remove a property from a return value. Do not change the type of a property of a return value. You can add a property. ([README][dm-guides], [GitHub][dm-methods-gh])
- To replace a method, add a new method with a new name. If the project is in production, remove the old method in a second change. Tell the person to deploy the first change before the second change (D-91). ([README][dm-guides], [GitHub][dm-methods-gh])
- If the project is in production, make one change with only the new method. Tell the person to deploy this change before the change that calls the method (D-91). ([README][dm-guides], [GitHub][dm-methods-gh])
- If the project is in production, make one change with only a new property of a return value. Tell the person to deploy this change before the change that reads the property (D-91). ([README][dm-guides], [GitHub][dm-methods-gh])

#### Runner

- Each instance runs its new migrations at its next start, before its first request. All new migrations run in one transaction. ([README][dm-how], [GitHub][dm-how-gh])
- If a migration fails, the start of the instance fails. The stub keeps the error. Thus get a new stub for each call (D-62). ([README][dm-how], [GitHub][dm-how-gh])
- In a test on a new instance, compare the names in `_migrations` with the constant `migrationNames` (D-64, D-86). The linked page of the library shows a test that imports the list. The kit has no import of the list. ([README][dm-rules], [GitHub][dm-vitest-gh])
- If a migration changes many rows, measure its time on an instance with as many rows as the largest instance. ([README][dm-rules], [GitHub][dm-time-gh])

[zeg-rules]: node_modules/@otar/zeg/README.md#rules
[zeg-rules-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#rules
[zeg-opinions]: node_modules/@otar/zeg/README.md#opinions
[zeg-opinions-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#opinions
[zeg-api]: node_modules/@otar/zeg/README.md#api
[zeg-api-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#api
[zeg-errors]: node_modules/@otar/zeg/README.md#errors
[zeg-errors-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#errors
[zeg-middleware]: node_modules/@otar/zeg/README.md#middleware
[zeg-middleware-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#middleware
[zeg-background-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/docs/syntax.md#313-background-commands
[zeg-types]: node_modules/@otar/zeg/README.md#types-in-the-editor
[zeg-types-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/README.md#types-in-the-editor
[zeg-why]: node_modules/@otar/zeg/README.md#why-zeg
[zeg-fake-handler-gh]: https://github.com/otar/zeg/blob/f9a61454e9d61e33f7edf32a3961ef0e92c178af/docs/syntax.md#73-test-with-a-fake-handler
[de-events]: node_modules/durable-events/README.md#events
[de-events-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#events
[de-change]: node_modules/durable-events/README.md#change-an-event
[de-change-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#change-an-event
[de-deploy]: node_modules/durable-events/README.md#run-and-deploy
[de-deploy-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#run-and-deploy
[de-aggregates]: node_modules/durable-events/README.md#aggregates
[de-aggregates-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#aggregates
[de-limits]: node_modules/durable-events/README.md#limits
[de-limits-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#limits
[de-consumers]: node_modules/durable-events/README.md#consumers
[de-consumers-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#consumers
[de-delivery]: node_modules/durable-events/README.md#delivery
[de-delivery-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#delivery
[de-after-error]: node_modules/durable-events/README.md#after-a-consumer-error
[de-after-error-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#after-a-consumer-error
[de-redeliver]: node_modules/durable-events/README.md#redeliver
[de-redeliver-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#redeliver
[de-reactor]: node_modules/durable-events/README.md#a-reactor-that-makes-a-new-aggregate
[de-reactor-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#a-reactor-that-makes-a-new-aggregate
[de-create]: node_modules/durable-events/README.md#a-create-request-that-comes-again
[de-create-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#a-create-request-that-comes-again
[de-lost]: node_modules/durable-events/README.md#lost-updates
[de-lost-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#lost-updates
[de-personal]: node_modules/durable-events/README.md#secrets-and-personal-data
[de-personal-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#secrets-and-personal-data
[de-instances]: node_modules/durable-events/README.md#event-store-instances
[de-instances-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#event-store-instances
[de-errors]: node_modules/durable-events/README.md#errors
[de-errors-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#errors
[de-replay]: node_modules/durable-events/README.md#replay
[de-replay-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#replay
[de-replay-live]: node_modules/durable-events/README.md#replay-and-live-deliveries
[de-replay-live-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#replay-and-live-deliveries
[de-test-aggregates]: node_modules/durable-events/README.md#testing-your-aggregates
[de-test-aggregates-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#testing-your-aggregates
[de-test-consumers]: node_modules/durable-events/README.md#testing-your-consumers
[de-test-consumers-gh]: https://github.com/otar/durable-events/blob/62cafa893557997d0c26458bb09c5047ac109536/README.md#testing-your-consumers
[dm-rules]: node_modules/durable-migrations/README.md#rules
[dm-rules-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/README.md#rules
[dm-compatible-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/writing-migrations.md#keep-the-schema-compatible-with-old-code
[dm-all-rules-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/writing-migrations.md#rules
[dm-old-schema-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/test-and-deploy.md#do-a-test-with-vitest-on-an-object-with-the-old-schema
[dm-vitest-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/test-and-deploy.md#do-a-test-with-vitest
[dm-time-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/test-and-deploy.md#measure-the-time-of-the-migrations
[dm-methods-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/test-and-deploy.md#keep-the-methods-compatible-during-a-deployment
[dm-guides]: node_modules/durable-migrations/README.md#guides
[dm-how]: node_modules/durable-migrations/README.md#how-it-works
[dm-how-gh]: https://github.com/otar/durable-migrations/blob/46b6820d127bb3f5f4c358eb9e130e0861d29b81/docs/how-it-works.md
