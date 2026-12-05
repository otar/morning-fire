# morning-fire: decisions

This file lists the decisions for morning-fire, a starter kit for Cloudflare Workers in JavaScript. Each decision has an ID. The later documents and the code comments refer to these IDs.

The user made the decisions in six rounds of questions on 2026-12-05. Some decisions add an exact detail to an answer of the user, or they follow from the documentation of a library. These decisions have the mark **(detail)**. When the user approves phase 1, the user also approves these details.

To change a decision, change this file first. Then update the documents and the code that refer to it. The section "History" at the end lists the revisions of this file.

## Terms

- **Kit:** this repository.
- **Project:** a repository that starts as a copy of the kit.
- **Example:** the users feature of the kit (D-45, D-52).
- **Message, command, query, handler, pair, middleware function, glob output:** the terms of zeg.
- **Aggregate, event, consumer, event store, delivery:** the terms of durable-events.
- **Projection:** a consumer that writes a read model.
- **Reactor:** a consumer that dispatches a follow-up command.
- **Read model:** the data that query handlers read.
- **Read-model class:** a SQLite Durable Object class that keeps one read model (D-60).
- **Migration:** a SQL change of the database of a read-model class. durable-migrations runs it. This is not the Wrangler field `migrations` (D-61).
- **Route:** an HTTP method and a path under `/api`, and the function that handles it.
- **Check command:** `npm run check` (D-82).

## Scope

- **D-01** The kit is a template repository for one Cloudflare Worker. It contains a JSON API under `/api`, static assets from `public/`, the example, tests, `README.md`, `AGENTS.md`, `CLAUDE.md`, and this file.
- **D-02** The kit uses these libraries and tools: Vite with `@cloudflare/vite-plugin`, zeg, zod, durable-events, durable-migrations, and itty-router.
- **D-03** The kit has no TypeScript source files. All source files and test files are `.js` files. TypeScript is only a tool for type checks (D-80). **(detail)** One generated declaration file, `worker-configuration.d.ts`, is in the repository (D-81).
- **D-04** The main users of the kit are coding agents. The second group is people. **(detail)** Each rule has one place: `AGENTS.md` for agents, and `README.md` for people (D-110).
- **D-05** These items are not in the kit: authentication of end users, admin routes, CORS, rate limits, security headers, OpenAPI output, Cloudflare Queues, D1, a frontend framework, and generator scripts. **(detail)** `AGENTS.md` shows the place for authentication (D-114). `README.md` shows the admin calls as recipes (D-73).
- **D-06** The name of the kit is `morning-fire`. The repository is `otar/morning-fire`. The user marks it as a template repository in the GitHub settings. A new project starts with "Use this template" or with `git clone`. **(detail)** `README.md` gives the steps to rename a project.
- **D-07** **(detail)** The license is MIT, the same as the three libraries.

## Dependencies

- **D-10** The kit gets the three libraries as git dependencies. Each dependency has a full commit SHA. The kit does not use npm versions of these libraries, because they are not on npm.

  | Package | Dependency |
  |---|---|
  | `@otar/zeg` | `github:otar/zeg#f9a61454e9d61e33f7edf32a3961ef0e92c178af` |
  | `durable-events` | `github:otar/durable-events#62cafa893557997d0c26458bb09c5047ac109536` |
  | `durable-migrations` | `github:otar/durable-migrations#46b6820d127bb3f5f4c358eb9e130e0861d29b81` |

- **D-11** The user makes the repository `otar/durable-events` public before the kit release. Until then, `npm install` needs GitHub credentials, and the CI workflow (D-90) fails.
- **D-12** **(detail)** All other dependencies have exact versions, without `^` or `~`. The repository contains `package-lock.json`. The reason: the three libraries are 0.x versions, and a minor version can change their API.
- **D-13** **(detail)** The kit starts with these versions. The spike passed with them (background fact 1). Phase 3 selects the versions of ESLint, Prettier, TypeScript, and the coverage tool, and it records all versions in `README.md`.

  | Package | Version |
  |---|---|
  | `vite` | 8.4.1 |
  | `@cloudflare/vite-plugin` | 1.72.1 |
  | `wrangler` | 4.171.0 |
  | `vitest` | 5.1.2 |
  | `@cloudflare/vitest-plugin` | 1.10.3 |
  | `zod` | 4.6.7 |
  | `itty-router` | 5.0.24 |

- **D-14** **(detail)** The package manager is npm. The file `.nvmrc` contains `24`. The field `engines.node` in `package.json` is `>=22.12.0`. The reason: Wrangler 4.171.0 needs Node.js 22.12 or later, and Workers Builds uses Node.js 24.
- **D-15** **(detail)** `dependencies` contains the packages that the Worker bundle contains: the three libraries, `zod`, and `itty-router`. `devDependencies` contains the tools.
- **D-16** **(detail)** The kit does not use `@cloudflare/vitest-pool-workers`. This package is deprecated, and it supports only Vitest 4. `AGENTS.md` forbids it, because many examples on the web still use it.
- **D-17** **(detail)** The kit has no automatic update tool, for example Renovate or Dependabot. `README.md` gives the steps to update a git dependency to a new commit.

## Jobs of the libraries

- **D-20** Each library has one job:

  | Library | Job |
  |---|---|
  | itty-router | Finds the route for a request under `/api`. |
  | zod | Validates the input of a route (D-30). |
  | zeg | Dispatches each write as a command and each read as a query. |
  | durable-events | Keeps the events of the aggregates, and delivers new events to the consumers. |
  | durable-migrations | Runs the migrations of each read-model class (D-63). |

- **D-21** A route makes a message and calls `command()` or `query()`. A route does not load an aggregate, and it does not read a read model.
- **D-22** A command handler loads or starts one aggregate, calls one method of the aggregate, and calls `save()`. **(detail)** A command handler changes one aggregate only. To change a second aggregate, a reactor dispatches a second command (D-24).
- **D-23** A query handler reads only read models. It does not load an aggregate.
- **D-24** Consumers run after `save()`, in the same request. A projection writes a read model. A reactor dispatches a follow-up command.
- **D-25** **(detail)** Zeg dispatches run only in the Worker: in routes, in handlers, in consumers, and in `scheduled()`. A Durable Object class never calls `command()` or `query()`. Both libraries expect this.
- **D-26** **(detail)** Zeg gives no context to handlers. Thus a route puts all request data that a handler needs into the message. A handler imports `env` from `'cloudflare:workers'` for the bindings. The kit keeps no request data in module-level variables, because one isolate serves many requests at the same time.
- **D-27** **(detail)** The flow of a write and a read in the example:

  ```
  POST /api/users
    -> itty-router -> route function
    -> zod validates the body
    -> command(new RegisterUser({ userUlid, email }))
    -> zeg middleware: logDispatch, background, traceDispatch
    -> RegisterUserHandler: UserAggregateRoot.start(userUlid).register(email).save()
         -> EventStore (Durable Object of durable-events) stores UserRegistered
         -> the consumers run in the same request:
              10-UsersProjection      -> UsersReadModel (Durable Object with durable-migrations)
              50-WelcomeEmailReactor  -> command(new SendWelcomeEmail({ ... }))
    -> 201 { "ulid": "..." }

  GET /api/users/:ulid
    -> query(new GetUser({ userUlid })) -> GetUserHandler -> UsersReadModel.getUser()
    -> 200 { "ulid": "...", "email": "..." }
  ```

## Validation and messages

- **D-30** zod validates input only in the routes. Each route has its own zod schema for the request body, the path parameters, and the query string. Messages have no schema.
- **D-31** Commands that a reactor dispatches get no validation. **(detail)** The reactor makes the message from the data of an event. The aggregate recorded this data from validated input.
- **D-32** The kit uses the classic `zod` API in all files. It does not use `zod/mini`. **(detail)** The reason: `zod/mini` throws `$ZodError`, and `$ZodError` is not `instanceof ZodError` from `zod`. Thus one API keeps one error class.
- **D-33** **(detail)** A message class is a named class with one constructor parameter: an object with named fields. The constructor copies each field to the message. Example: `new RegisterUser({ userUlid, email })`. The reason: a new field does not change the order of other parameters.
- **D-34** A create route gets the ULID of the new aggregate in this order: the ULID in the request body, then a new ULID from `ulid()` of durable-events. The route checks a ULID from the body with `isUlid()`. The route puts the ULID into the message and returns it in the response.
- **D-35** **(detail)** A ULID in a path parameter that is not valid gives 404, as in the durable-events README. A ULID in a request body that is not valid gives 400, because it is an error of the input.
- **D-36** **(detail)** A repeated create request with the same ULID and the same data succeeds again. `RegisterUserHandler` catches the `ConcurrencyError`, loads the aggregate, and compares the email. If the email is different, the handler throws a `DomainRuleError` (D-41), and the route returns 409.

## HTTP

- **D-40** The kit uses the `Router` of itty-router 5, with the base path `/api`. **(detail)** The `catch` option of the router changes each error into a response (D-42). A request to an unknown path under `/api` gives 404.
- **D-41** **(detail)** The kit has two error classes for the domain, in `src/lib/errors.js`:
  - `NotFoundError`: a query or a command does not find its aggregate or its row.
  - `DomainRuleError`: a method of an aggregate refuses the command, because a rule of the domain does not permit it.
- **D-42** Each error response uses RFC 9457 (`application/problem+json`). **(detail)** The members are `type` (always `about:blank`), `title` (the HTTP status text), `status`, `detail`, and the extension member `code`. For a validation error, the extension member `errors` contains the zod issues (`path`, `code`, `message`).
- **D-43** **(detail)** The status of each error:

  | Error | Status | `code` |
  |---|---|---|
  | `ZodError`, or a body that is not JSON | 400 | `VALIDATION` |
  | `NotFoundError`, `INVALID_ULID` in a path, `AGGREGATE_TYPE_MISMATCH` | 404 | `NOT_FOUND` |
  | `DomainRuleError` | 409 | `DOMAIN_RULE` |
  | `ConcurrencyError` | 409 | `CONCURRENCY` |
  | `AGGREGATE_FORGOTTEN` | 410 | `GONE` |
  | `PAYLOAD_TOO_LARGE` | 413 | `PAYLOAD_TOO_LARGE` |
  | Each other error, also `ZegError` | 500 | `INTERNAL` |

  For status 500, `detail` does not contain the text of the error. The Worker writes the full error to the log.
- **D-44** **(detail)** After a `ConsumerError` from a command, the events are stored. Thus the route does not return an error. It returns status 202 with the normal body, and it writes `error.toJSON()` to the log. The route does not run the command again. A second run stores the events two times.
- **D-45** **(detail)** The routes of the example:

  | Route | Input | Message | Success |
  |---|---|---|---|
  | `POST /api/users` | body `{ email, ulid? }` | `RegisterUser` | 201 `{ ulid }` |
  | `PUT /api/users/:ulid/email` | body `{ email }` | `ChangeUserEmail` | 204 |
  | `GET /api/users/:ulid` | none | `GetUser` | 200 `{ ulid, email }` |
  | `GET /api/users` | query `limit`, `after` | `ListUsers` | 200 `{ users, next }` |

- **D-46** **(detail)** A list query returns the rows in ULID order. `limit` is 20 by default and 100 at most. `after` is the ULID of the last row of the earlier page. `next` is the ULID of the last row, or `null` on the last page.

## Aggregates, events, and the event store

- **D-50** **(detail)** The names:

  | Item | Form | Example |
  |---|---|---|
  | Command | Imperative verb and noun | `RegisterUser`, `ChangeUserEmail` |
  | Query | `Get` or `List` and a noun | `GetUser`, `ListUsers` |
  | Event | Noun and past tense | `UserRegistered`, `UserEmailChanged` |
  | Aggregate | Noun and `AggregateRoot` | `UserAggregateRoot` |
  | Consumer file | Two digits, a hyphen, and a name | `10-UsersProjection.js`, `50-WelcomeEmailReactor.js` |
  | Read-model class | Plural noun and `ReadModel` | `UsersReadModel` |

  An event class name and an aggregate class name are stored data. To rename one of them, add the old name to `static formerNames`.
- **D-51** Events are plain classes without zod. **(detail)** durable-events does not run the constructor of a stored event. Thus a check in the constructor does not run when an aggregate loads.
- **D-52** **(detail)** The example aggregate `UserAggregateRoot` has these rules:
  - `register(email)` throws a `DomainRuleError` if the user exists already.
  - `changeEmail(email)` throws a `NotFoundError` if the user does not exist. It records nothing if the email is the same.
- **D-53** **(detail)** The example does not make emails unique across users. A unique value across aggregates needs a separate reservation step, and the example stays small. `README.md` states this limit.
- **D-54** The Worker exports the `EventStore` class of durable-events. The kit has no subclass of `EventStore`. **(detail)** The reason: a table or a method of a subclass can break the library (background fact 6).
- **D-55** **(detail)** All aggregates use the default event store instance `'global'`. The kit sets no `jurisdiction` and no `locationHint`. `AGENTS.md` and `README.md` say: select the instances before production, because the library does not move stored events.

## Consumers

- **D-56** **(detail)** `10-UsersProjection` writes each user event to `UsersReadModel`. Each write has a version guard. Thus an event that comes again, or an older event, changes nothing.
- **D-57** **(detail)** `50-WelcomeEmailReactor` dispatches `SendWelcomeEmail` for each `UserRegistered`. It has `static replay = false`. It gives `event.meta.eventUlid` as the idempotency key in the message.
- **D-58** `SendWelcomeEmailHandler` only writes a log line. The kit has no email service.
- **D-59** **(detail)** A consumer waits for each command that it dispatches. A consumer never dispatches a background command (D-71), because the delivery must know if the command failed.

## Read models

- **D-60** Each read model has its own read-model class. The class is a SQLite Durable Object. The example has one read-model class: `UsersReadModel`.
- **D-61** The Wrangler configuration declares the Durable Object classes with the field `exports`, if the test deploy (D-92) passes. If the test deploy fails, or if it is not possible, the kit uses the field `migrations` with `new_sqlite_classes`. **(detail)** The bindings are `EVENT_STORE` for `EventStore` and `USERS_READ_MODEL` for `UsersReadModel`.
- **D-62** Each read-model class uses one named instance. **(detail)** The name is `'global'`. The Worker gets a new stub for each call, for example `env.USERS_READ_MODEL.getByName('global')`. The reason: a stub keeps the error of a failed start (background fact 13).
- **D-63** The constructor of a read-model class calls `runMigrations(ctx.storage, migrations)` inside `ctx.blockConcurrencyWhile()`. It does not catch the error of the runner.
- **D-64** **(detail)** The migrations of a read-model class are in one `migrations.js` file next to the class. The file is one object literal with `// @ts-check`. The keys are descriptive snake_case names, for example `create_users`. `AGENTS.md` lists the rules of durable-migrations: add a migration only at the end, never change or remove a deployed migration, and no `BEGIN` or `COMMIT`.
- **D-65** **(detail)** A read-model class has RPC methods for the projections and RPC methods for the query handlers. Each method returns plain JSON values.

## Zeg middleware

- **D-70** The kit uses the middleware functions of the zeg example, in this order: `logDispatch`, `background`, `traceDispatch`. The files are in `src/middleware/`, outside the glob folders.
- **D-71** **(detail)** `background` runs a command with `static background = true` through `waitUntil()`. The caller does not wait, and nothing runs the command again after an error. The example has no background command. `AGENTS.md` says: use a background command only for work that can get lost, and never in a consumer (D-59).
- **D-72** **(detail)** `logDispatch` writes one JSON object for each dispatch with `console.log()`. `traceDispatch` makes a span for each dispatch. The spans record data only when a project enables traces (D-77).
- **D-73** **(detail)** `README.md` shows the operator calls of durable-events as code recipes: `stats()`, `listBehind()`, `redeliver()`, `skip()`, and `replay()`. It also shows the recipes for `forget()`, for an upcaster with `formerNames`, and for `ETag` with `If-Match`.

## Cloudflare configuration

- **D-74** The kit uses version 1 of `@cloudflare/vite-plugin` and `wrangler.jsonc`. **(detail)** The reason: version 2 is a release candidate, and it reads `cloudflare.config.ts`, a TypeScript file.
- **D-75** **(detail)** `compatibility_date` is `2026-11-01`. The kit sets no compatibility flags. This is the newest date that durable-events tested. `nodejs_compat` is on by default since `2026-08-04`.
- **D-76** **(detail)** `vite.config.js` sets `build.rolldownOptions.output.keepNames` to `true`. The build does not minify. The reason: durable-events stores class names, and Rolldown can rename a class also without minify (background fact 8).
- **D-77** **(detail)** `wrangler.jsonc` turns on observability (logs). Traces stay off. `README.md` shows how to enable traces.
- **D-78** The Worker serves static assets from `public/`. The API is under `/api`. **(detail)** `public/` contains one `index.html` that describes the API. `wrangler.jsonc` sets `assets.run_worker_first` to `["/api/*"]`. It does not set `assets.directory`, because the Vite plugin sets it.
- **D-79** **(detail)** A cron trigger runs every 5 minutes (`*/5 * * * *`). `scheduled()` calls `redeliver({ limit: 50 })`, writes each error to the log, and writes a warning if `stats().stoppedDeliveries` is more than 0. These are the defaults of the durable-events README.

## Types, lint, and format

- **D-80** The kit checks its JavaScript with TypeScript. **(detail)** `jsconfig.json` sets `checkJs` to `true` and `strict` to `false`. The command is `tsc --noEmit -p jsconfig.json`.
- **D-81** `worker-configuration.d.ts` comes from `wrangler types`, and it is in the repository. The check command runs `wrangler types --check`. Thus the file must match `wrangler.jsonc`.
- **D-82** The check command `npm run check` runs lint, the format check, the type check, the tests, and the build. **(detail)** An agent's work is done only when this command passes.
- **D-83** **(detail)** The kit uses ESLint with a flat configuration, and Prettier. The rule `no-dupe-keys` is on, and the rule `sort-keys` is off, because a sorted migration list breaks the history check of durable-migrations. The rule `curly` is `all`, as in zeg.

## Tests

- **D-85** The tests run with Vitest and `@cloudflare/vitest-plugin`, in workerd. **(detail)** `vitest.config.js` uses `cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' } })`. The tests are in `test/`, with the same folders as `src/`.
- **D-86** **(detail)** The test layers:

  | Layer | Method |
  |---|---|
  | Aggregate | `fromHistory()`, then a method, then `unsavedEvents` |
  | Consumer | `testEvent()`, then `handle()` |
  | Read-model class | A new object runs all migrations, and each RPC method works |
  | Route | `exports.default.fetch()` from `'cloudflare:workers'`, with a setup file that imports `'cloudflare:test'` |

- **D-87** **(detail)** `npm run coverage` writes a coverage report. It has no threshold, and the check command does not run it.

## CI and deploy

- **D-90** A GitHub Actions workflow runs `npm ci` and `npm run check` on each push and each pull request. **(detail)** It uses the Node.js version of `.nvmrc`.
- **D-91** The deploy is manual: `npm run deploy` runs `vite build`, then `wrangler deploy`. `README.md` has a recipe for a deploy from GitHub Actions.
- **D-92** Before the kit release, one test deploy runs from the work session. **(detail)** The steps:
  1. The user gives a Cloudflare API token through the secure credential form of the session. The token never appears in the chat or in a file.
  2. The Worker gets a temporary name, for example `morning-fire-smoke-test`.
  3. A smoke test sends requests to all routes, and to `index.html`. It also checks the cron trigger in the dashboard data.
  4. The Worker and its Durable Object data are deleted after the test.
- **D-93** **(detail)** The kit has one environment: local development and production. The kit needs no secrets. `README.md` shows `.dev.vars` and `wrangler secret put` for later secrets, and a recipe for a staging environment with `CLOUDFLARE_ENV`.

## Documentation

- **D-110** `README.md` is for people: the purpose, the quick start, the architecture, the commands, the folder layout, the deploy, the recipes (D-73, D-91, D-93), and the steps to rename a project.
- **D-111** `AGENTS.md` is for coding agents: the commands, the jobs of the libraries, a checklist of rules, step-by-step recipes, the definition of done (D-82), a list of forbidden actions, and a digest of the library rules.
- **D-112** **(detail)** The recipes in `AGENTS.md`: add a command, add a query, add an event, add a consumer, add a read-model class, add a migration, add a route, change an event, and remove the example.
- **D-113** The digest of each library rule links to `node_modules/<package>/README.md` and to the docs on GitHub at the pinned commit (D-10).
- **D-114** **(detail)** `AGENTS.md` shows the place for authentication: the route checks the request and puts the ID of the user into the message.
- **D-115** `CLAUDE.md` contains only the line `@AGENTS.md`. **(detail)** The reason: if both files exist, Claude Code reads only `CLAUDE.md`. The user allows this file as an exception to the personal rule about `CLAUDE.md`.
- **D-116** This file, `docs/decisions.md`, stays in the kit for later agents.
- **D-117** All documents and code comments use ASD-STE100 Simplified Technical English.
- **D-118** **(detail)** `AGENTS.md` gives the facts about the dev server: `vite dev` prints the Local Explorer API routes for agents, and a stop of the server must stop the Vite child process.

## Folder layout

- **D-120** **(detail)** The folders are flat by kind. Phase 2 gives each file.

  ```
  public/               static assets
  src/
    index.js            Zeg(), setupDurableEvents(), exports, fetch(), scheduled()
    http/               router, routes, error responses
    commands/           zeg pairs only: X.js and XHandler.js
    queries/            zeg pairs only
    aggregates/         XAggregateRoot.js
    events/             one class in each file, class name = file name
    consumers/          NN-Name.js: projections and reactors
    read-models/        read-model classes and their migrations.js files
    middleware/         zeg middleware functions
    lib/                helpers and shared zod schemas
  test/                 the same folders as src/
  docs/decisions.md     this file
  ```

- **D-121** **(detail)** Only zeg pairs are in `src/commands/` and `src/queries/`. Helpers and shared zod schemas are in `src/lib/`. The reason: zeg stops the Worker if a file in a glob folder is not part of a pair.
- **D-122** **(detail)** The kit keeps at least one pair in `src/commands/` and one in `src/queries/`. If a project removes all pairs of one kind, it must also remove the option of that kind from `Zeg()`. The reason: zeg stops the Worker for a glob output with no files.

## Process

- **D-130** The work has three phases. After each phase, the work stops until the user approves the phase.
  1. Phase 1 writes this file.
  2. Phase 2 writes `docs/syntax.md`: each file of the kit, and the syntax of each file. **(detail)** `docs/syntax.md` stays in the kit, as in zeg.
  3. Phase 3 writes the code, the tests, `README.md`, `AGENTS.md`, and `CLAUDE.md`, and it runs the test deploy (D-92).
- **D-131** Commits, pushes, and pull requests happen only when the user asks.
- **D-132** The work branch is `feat/starter-kit`. **(detail)** The branch `main` gets one first commit with `LICENSE` and `.gitignore`. The pull request goes from `feat/starter-kit` to `main`.
- **D-133** The author and the committer of each commit are `Otar Chekurishvili <otar@hey.com>`. Commit messages, code comments, and documents contain no text about AI tools. A commit message has the form `<type>: <description>`.

## Background facts

The facts come from the examination of the libraries and from a spike on 2026-12-05. The spike was a throwaway project that combined the three libraries in one Vite build.

1. The spike passed all steps with the versions of D-13: the install, `vite build`, `vite dev`, `vite preview`, and 4 of 4 tests in workerd. No library code changed.
2. `npm view` gives 404 for `@otar/zeg`, `durable-events`, and `durable-migrations`.
3. Zeg needs `import.meta.glob(..., { eager: true })` without the `import` option (`otar/zeg` `src/zeg.js` lines 184-189, D-07 of zeg). durable-events needs `{ eager: true, import: 'default' }` (durable-events `README.md`, section Quick start).
4. Each file in a zeg glob must be part of a pair (D-10 of zeg). A glob output with no files stops the Worker (`src/zeg.js` lines 173-176, D-09 of zeg).
5. Zeg rejects a plain object as a message (D-27 of zeg). A middleware function cannot give a changed message to the handler, because `next()` has no arguments (D-83 of zeg).
6. `EventStore` has no constructor. It creates the tables `events`, `deliveries`, and `forgotten` with `CREATE TABLE IF NOT EXISTS` at the first write (durable-events `src/event-store.js` lines 3-39). In a lab, a subclass with a migration that created a table named `events` broke `save()`. A subclass method named `load`, `append`, or `stats` replaces a library RPC method.
7. The design log of durable-events plans a future table for its schema version, without a name (durable-events `docs/syntax-plan.md` line 853).
8. Rolldown can rename a class if two modules use the same class name, also without minify. A build with minify and without `keepNames` does not start (durable-events `docs/syntax-plan.md` section 7.4, and the spike).
9. `zod` and `zod/mini` run in workerd with no eval warning. zod checks `navigator.userAgent` for `Cloudflare` and then does not use `new Function` (`zod/v4/core/util.js` line 224). A `zod/mini` error is not `instanceof ZodError` (spike).
10. After minify and gzip with Rolldown, `zod` is 24 KB and `zod/mini` is 5 KB.
11. Cloudflare calls the Wrangler field `migrations` legacy. The field `exports` declares Durable Object classes. The two fields are mutually exclusive, and a Worker cannot go back from `exports` to `migrations` (https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/).
12. `@cloudflare/vite-plugin` 2.0.0-rc.9 reads `cloudflare.config.ts` and deploys with `cf deploy` (https://developers.cloudflare.com/workers/vite-plugin/v2-beta/).
13. A stub keeps the error of a failed start of a Durable Object. The Worker must get a new stub (durable-migrations `docs/how-it-works.md` line 61).
14. The Vite plugin builds static assets if `public/` is not empty. The plugin sets `assets.directory` in the output configuration (https://developers.cloudflare.com/workers/vite-plugin/reference/static-assets/).
15. If both `CLAUDE.md` and `AGENTS.md` exist, Claude Code reads only `CLAUDE.md`. A `CLAUDE.md` with the line `@AGENTS.md` imports `AGENTS.md` (https://code.claude.com/docs/en/memory).
16. `wrangler` 4.171.0 needs Node.js 22.12.0 or later. `vitest` 5.1.2 needs Node.js `^22.12.0 || ^24.0.0 || >=26.0.0` (`npm view <package> engines`).
17. After a `ConsumerError` from `save()`, the events are stored. A second run of the command records the events again (durable-events `README.md`, section Errors).
18. On the Workers Free plan, Durable Objects write 100,000 rows each day. One `save()` of one event with consumers writes 4 rows (durable-events `README.md`, section Limits).
19. `vite dev` detects an AI agent and prints the routes of the Local Explorer API. A stop of the parent `npx` process does not stop the Vite child process (spike).
20. `@cloudflare/vitest-pool-workers` is deprecated, and it supports only Vitest 4 (`npm view @cloudflare/vitest-pool-workers deprecated`).

## History

- Revision 1, 2026-12-05: the first version, after six rounds of questions.
