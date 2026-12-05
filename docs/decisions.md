# morning-fire: decisions

This file lists the decisions for morning-fire, a starter kit for Cloudflare Workers in JavaScript. Each decision has an ID. The later documents and the code comments refer to these IDs.

The owner made the decisions in seven rounds of questions on 2026-12-05. Round 7 answered the open points of the review of revision 1.

Some decisions come from the proposal table of the brainstorm, and the owner did not reject them. Some decisions add an exact detail to an answer of the owner. Some decisions follow from the documentation of a library. These decisions have the mark **(detail)**. In a decision, the mark applies to the text after it. When the owner approves phase 1, the owner also approves these details.

To change a decision, change this file first. Then update the documents and the code that refer to it. The section "History" at the end lists the revisions of this file.

## Terms

- **Owner:** the person who makes the decisions of the kit.
- **Kit:** this repository.
- **Kit release:** the merge of the pull request from `feat/starter-kit` into `main` (D-132).
- **Project:** a repository that starts as a copy of the kit.
- **End user:** a person or a program that sends requests to the API of a project.
- **Example:** the users feature of the kit (D-45, D-52).
- **User:** the example aggregate `UserAggregateRoot` and its data.
- **The three libraries:** Zeg, durable-events, and durable-migrations.
- **Spike:** the throwaway project of 2026-12-05 that combined the three libraries in one Vite build (fact 1).
- **Review kit:** the throwaway project of the review of revision 1 (fact 20).
- **ULID:** an ID of 26 capital Crockford base32 characters that sorts by time. durable-events makes a ULID with `ulid()` and checks it with `isUlid()`.
- **Message, kind, command, query, dispatch, handler, pair, key, middleware function, background command, glob output:** the terms of Zeg (Zeg `docs/decisions.md`, section Terms).
- **Glob folder:** a folder that `import.meta.glob` reads: `src/commands/`, `src/queries/`, `src/events/`, or `src/consumers/`.
- **Aggregate, event, consumer, event store, delivery:** the terms of durable-events.
- **Projection:** a consumer that writes a read model.
- **Reactor:** a consumer that dispatches a follow-up command.
- **Outside effect:** a change outside the event store and the read models, for example an email or a call to a webhook.
- **Read model:** the data that query handlers read.
- **Read-model class:** a SQLite Durable Object class that keeps one read model (D-60).
- **Version guard:** a condition of a read-model write. The write changes a row only if the version of the event is higher than the version in the row.
- **Migration:** a SQL change of the database of a read-model class. durable-migrations runs it. This is not the Wrangler field `migrations` (D-61).
- **Route:** an HTTP method and a path under `/api`, and the function that itty-router calls for them.
- **Admin call:** a call of one of these durable-events functions: `stats()`, `listBehind()`, `redeliver()`, `skip()`, or `replay()`.
- **Recipe:** a section of `README.md` or `AGENTS.md` that gives the steps or the code for one task. This is not the Zeg term "recipe".
- **Check command:** `npm run check` (D-82).

## Scope

- **D-01** The kit is a template repository for one Cloudflare Worker. It contains a JSON API under `/api`, static assets from `public/`, the example, and tests. It also contains `README.md`, `AGENTS.md`, `CLAUDE.md`, and this file.
- **D-02** The kit uses these libraries and tools: Vite with `@cloudflare/vite-plugin`, Zeg, zod, durable-events, durable-migrations, and itty-router.
- **D-03** The kit has no TypeScript source files. All source files and test files are `.js` files. TypeScript is only a tool for type checks (D-80). **(detail)** One generated declaration file, `worker-configuration.d.ts`, is in the repository (D-81).
- **D-04** Coding agents are the main readers of the kit. People are the second group of readers. A rule for both groups is in `AGENTS.md`, and `README.md` links to it. A recipe that only a person runs, for example a deploy or an admin call, is in `README.md`. **(detail)** Each other rule has one place. A rule for agents is in `AGENTS.md` (D-111). A rule for people is in `README.md` (D-110).
- **D-05** The kit has no admin routes, no generator scripts, no frontend framework, and no D1 database. **(detail)** The kit also has no authentication of end users, no CORS, no rate limits, and no security headers. It has no OpenAPI output and no Cloudflare Queues. `AGENTS.md` shows the place for authentication (D-114).
- **D-06** The name of the kit is `morning-fire`. The repository is `otar/morning-fire`. The owner marks it as a template repository in the GitHub settings. A new project starts with "Use this template" or with `git clone`. `README.md` gives the steps to rename a project. **(detail)** For a project from `git clone`, the rename steps also change the remote `origin`.
- **D-07** **(detail)** The license is MIT, the same as the three libraries.

## Dependencies

- **D-10** The kit gets the three libraries as git dependencies. Each dependency has a full commit SHA. The kit does not use npm versions of these libraries, because they are not on npm (fact 2).

  | Package | Dependency |
  |---|---|
  | `@otar/zeg` | `github:otar/zeg#f9a61454e9d61e33f7edf32a3961ef0e92c178af` |
  | `durable-events` | `github:otar/durable-events#62cafa893557997d0c26458bb09c5047ac109536` |
  | `durable-migrations` | `github:otar/durable-migrations#46b6820d127bb3f5f4c358eb9e130e0861d29b81` |

- **D-11** The owner makes the repository `otar/durable-events` public before the kit release. **(detail)** Until then, `npm install` needs GitHub credentials, and the CI workflow (D-90) fails.
- **D-12** **(detail)** All other dependencies have exact versions, without `^` or `~`. The repository contains `package-lock.json`. The reason: each new project starts with the versions that the kit tested (D-13).
- **D-13** `README.md` lists the version of each package. **(detail)** The kit starts with the versions in the table. Phase 3 selects the versions of ESLint, Prettier, TypeScript, and the coverage tool. The spike passed with these versions, except itty-router (fact 1). The review kit passed with itty-router 5.0.24 (fact 20). Phase 3 makes sure that the git install of D-10 works.

  | Package | Version |
  |---|---|
  | `vite` | 8.4.1 |
  | `@cloudflare/vite-plugin` | 1.72.1 |
  | `wrangler` | 4.171.0 |
  | `vitest` | 5.1.2 |
  | `@cloudflare/vitest-plugin` | 1.10.3 |
  | `zod` | 4.6.7 |
  | `itty-router` | 5.0.24 |

- **D-14** **(detail)** The package manager is npm. The file `.nvmrc` contains `24`. The field `engines.node` in `package.json` is `^22.12.0 || ^24.0.0 || >=26.0.0`. The reason: Vitest 5.1.2 accepts only this range, and Wrangler 4.171.0 accepts all of it (fact 16).
- **D-15** **(detail)** `dependencies` contains the packages that the Worker bundle contains: the three libraries, `zod`, and `itty-router`. `devDependencies` contains the tools.
- **D-16** **(detail)** The kit does not use `@cloudflare/vitest-pool-workers`. This package is deprecated, and it supports only Vitest 4 (fact 19). `AGENTS.md` forbids it, because many guides on the web still use it.
- **D-17** **(detail)** The kit has no automatic update tool, for example Renovate or Dependabot. `README.md` gives the steps to update a git dependency to a new commit, and a tool to a new version. After an update of `wrangler`, the steps run `npx wrangler types` again (D-81). Each update also changes the version list of D-13.

## Jobs of the libraries

- **D-20** Each library has one job:

  | Library | Job |
  |---|---|
  | itty-router | Finds the route for a request under `/api`. |
  | zod | Validates the input of a route (D-30). |
  | Zeg | Dispatches each write as a command and each read as a query. |
  | durable-events | Keeps the events of the aggregates, and delivers new events to the consumers. |
  | durable-migrations | Runs the migrations of each read-model class (D-63). |

- **D-21** A route makes a message and calls `command()` or `query()`. A route does not load an aggregate, and it does not read a read model.
- **D-22** A command handler loads or starts one aggregate, calls one method of the aggregate, and calls `save()`. A command handler for an outside effect is the exception: it uses no aggregate. The example has one such handler: `SendWelcomeEmailHandler` (D-58). **(detail)** A command handler changes one aggregate only. To change a second aggregate, a reactor dispatches a second command (D-24). D-36 gives the retry rule of the create handler.
- **D-23** A query handler reads only read models. It does not load an aggregate.
- **D-24** Usually, consumers run after `save()`, in the same request. A projection writes a read model. A reactor dispatches a follow-up command. **(detail)** If another request holds the delivery lease of the aggregate, that request delivers the events. After a consumer error, the next `save()` of the aggregate or the cron trigger (D-79) delivers them. Thus a read model can be behind a response with a 2xx status.
- **D-25** **(detail)** Zeg dispatches run only in the Worker: in routes and in consumers. Consumers also run in `scheduled()` (D-79). A handler does not call `command()` or `query()`. A follow-up command comes from a reactor (D-24). A Durable Object class never calls `command()` or `query()`. The reason: all writes start in the Worker, and a read-model class keeps only its own read model.
- **D-26** **(detail)** Zeg gives no context to handlers. Thus a route puts all request data that a handler needs into the message. A handler imports `env` from `'cloudflare:workers'` for the bindings. The kit keeps no request data in module-level variables, because one isolate serves many requests at the same time.
- **D-27** **(detail)** The flow of a write and a read in the example:

  ```
  POST /api/users
    -> itty-router -> route function
    -> zod validates the body
    -> command(new RegisterUser({ userUlid, email }))
    -> Zeg middleware: logDispatch, background, traceDispatch
    -> RegisterUserHandler: UserAggregateRoot.start(userUlid).register(email).save()
         (a repeated ULID: D-36)
         -> EventStore (Durable Object of durable-events) stores UserRegistered
         -> the consumers run in the same request:
              10-UsersProjection      -> UsersReadModel (Durable Object with durable-migrations)
              50-WelcomeEmailReactor  -> command(new SendWelcomeEmail({ ... }))
    -> 201 { "ulid": "..." }

  GET /api/users/:ulid
    -> itty-router -> route function
    -> isUlid() checks the path ULID (D-35)
    -> query(new GetUser({ userUlid })) -> GetUserHandler -> UsersReadModel.getUser()
    -> 200 { "ulid": "...", "email": "..." }
  ```

## Validation and messages

- **D-30** zod validates input only in the routes. Messages have no schema. **(detail)** Each route has its own zod schema for the request body and for the query string. A route schema can use shared parts from `src/lib/`, for example an email schema (D-121). A route checks a ULID in a path parameter with `isUlid()`, not with zod (D-35).
- **D-31** Commands that a reactor dispatches get no validation. **(detail)** The reactor makes the message from the data of an event. The aggregate recorded this data from validated input.
- **D-32** The kit uses the classic `zod` API in all files. It does not use `zod/mini`. **(detail)** The reason: `zod/mini` throws `$ZodError`, and `$ZodError` is not `instanceof ZodError` from `zod` (fact 9). Thus one API keeps one error class. The classic API is 19 KB larger after gzip (fact 10).
- **D-33** **(detail)** A message class is a named class with one constructor parameter: an object with named fields. The constructor copies each field to the message. For example: `new RegisterUser({ userUlid, email })`. The reason: a new field does not change the order of other parameters. Zeg rejects a plain object as a message (fact 5), thus the route always uses `new`.
- **D-34** A create route gets the ULID of the new aggregate from the request body. If the body has no ULID, the route calls `ulid()` of durable-events. The route checks a ULID from the body with `isUlid()`. The route puts the ULID into the message, and it returns the ULID in the response with status 201. **(detail)** The zod schema of the body calls `isUlid()` in a `refine()` check. Thus a body ULID that is not valid gives a `ZodError` (D-43).
- **D-35** **(detail)** A route checks a ULID in a path parameter with `isUlid()`. If the ULID is not valid, the route throws a `NotFoundError`, and the response has status 404, as in the durable-events README. A ULID in a request body that is not valid gives 400, because it is an error of the input.
- **D-36** A repeated create request with the same ULID and the same data gets status 201 again. Thus a client can send a create request again after a timeout or after a `ConsumerError` (D-44). `RegisterUserHandler` catches the `ConcurrencyError` of `save()` and loads the user. If the email is the same, the handler returns. If the email is different, the handler throws a `DomainRuleError` (D-41). If `load()` throws `AGGREGATE_TYPE_MISMATCH`, the handler also throws a `DomainRuleError`. The route then returns 409 with the code `DOMAIN_RULE`. This is the pattern of the durable-events README, section "A create request that comes again".

## HTTP

- **D-40** The kit uses itty-router 5. **(detail)** The kit uses the export `Router`, with the base path `/api`. The `catch` option of the router changes each error into a response (D-42). The `finally` option returns a 404 problem response if no route returns a response. This applies to unknown paths under `/api` and to the paths outside `/api` that match no asset (D-78). The reason: `Router` has no default 404 (fact 21).
- **D-41** **(detail)** The kit has two error classes for the domain, in `src/lib/errors.js`:
  - `NotFoundError`: a query or a command does not find its aggregate or its row. A route also throws it for a path ULID that is not valid (D-35).
  - `DomainRuleError`: an aggregate method or a command handler refuses the command, because a rule of the domain does not permit it.
- **D-42** Each error response uses RFC 9457 (`application/problem+json`). **(detail)** The members are `type` (always `about:blank`), `title` (the HTTP status text), `status`, `detail`, and the extension member `code`. For a validation error, the extension member `errors` contains the zod issues (`path`, `code`, `message`).
- **D-43** **(detail)** The status of each error:

  | Error | Status | `code` |
  |---|---|---|
  | `ZodError`, or a body that is not JSON | 400 | `VALIDATION` |
  | `NotFoundError`, `INVALID_ULID`, `AGGREGATE_TYPE_MISMATCH` | 404 | `NOT_FOUND` |
  | `DomainRuleError` | 409 | `DOMAIN_RULE` |
  | `ConcurrencyError` | 409 | `CONCURRENCY` |
  | `AGGREGATE_FORGOTTEN` | 410 | `GONE` |
  | `PAYLOAD_TOO_LARGE` | 413 | `PAYLOAD_TOO_LARGE` |
  | Each other error, also `ZegError` | 500 | `INTERNAL` |

  In the create flow, the handler changes `AGGREGATE_TYPE_MISMATCH` into a `DomainRuleError` (D-36). For status 500, `detail` does not contain the text of the error. The route writes the full error to the log (D-72).
- **D-44** **(detail)** After a `ConsumerError` from a command, the event store contains the events. Thus the route does not return an error. It returns status 202 with the normal body, and it writes `error.toJSON()` to the log (D-72). The route does not run the command again. The next `save()` of the aggregate or the cron trigger (D-79) gives the events to the consumers again (fact 17).
- **D-45** The example has four routes: register a user, change the email, get one user, and list users. **(detail)** The paths, the input, and the status codes:

  | Route | Input | Message | Success |
  |---|---|---|---|
  | `POST /api/users` | body `{ email, ulid? }` | `RegisterUser` | 201 `{ ulid }` |
  | `PUT /api/users/:ulid/email` | path `ulid`, body `{ email }` | `ChangeUserEmail` | 204 |
  | `GET /api/users/:ulid` | path `ulid` | `GetUser` | 200 `{ ulid, email }` |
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
- **D-51** **(detail)** Events are plain classes without zod. durable-events does not run the constructor of a stored event. Thus a check in the constructor does not run when an aggregate loads.
- **D-52** **(detail)** The example aggregate `UserAggregateRoot` has these rules:
  - `register(email)` throws a `DomainRuleError` if the aggregate has a `UserRegistered` event already. The create flow does not get this error, because `start()` gives an aggregate without events. A repeated ULID gives a `ConcurrencyError` at `save()` (D-36).
  - `changeEmail(email)` throws a `NotFoundError` if the user does not exist (version 0). It records nothing if the email is the same.
- **D-53** The example does not make emails unique across users. `README.md` states this limit. **(detail)** A unique value across aggregates needs a separate reservation step. `README.md` names this pattern.
- **D-54** The Worker exports the `EventStore` class of durable-events. The kit has no subclass of `EventStore`. **(detail)** The reason: a table or a method of a subclass can break the library (facts 6 and 7).
- **D-55** **(detail)** All aggregates use the default event store instance `'global'`. The kit sets no `jurisdiction` and no `locationHint`. `AGENTS.md` says: select the instances before production, because the library does not move stored events. `README.md` links to this rule (D-04).

## Consumers

- **D-56** **(detail)** `10-UsersProjection` writes each user event to `UsersReadModel`. Each write has a version guard. Thus an event that comes again, or an older event, changes nothing.
- **D-57** `50-WelcomeEmailReactor` dispatches `SendWelcomeEmail` for each `UserRegistered`. It has `static replay = false`. It gives `event.meta.eventUlid` as the idempotency key in the message.
- **D-58** `SendWelcomeEmailHandler` only writes a log line, because the kit has no email service. It is the handler for an outside effect of D-22, thus it uses no aggregate.
- **D-59** **(detail)** A consumer waits for each command that it dispatches. A consumer never dispatches a background command (D-71), because the delivery must know if the command failed. If a follow-up command saves an aggregate, the reactor and the handler obey the durable-events README, section "A reactor that makes a new aggregate". The `AGENTS.md` recipe "add a consumer" (D-112) gives these rules.

## Read models

- **D-60** Each read model has its own read-model class. The class is a SQLite Durable Object. The example has one read-model class: `UsersReadModel`.
- **D-61** `wrangler.jsonc` declares the Durable Object classes with the field `exports`, if the test deploy (D-92) passes. If the test deploy fails, or if it is not possible, the kit uses the field `migrations` with `new_sqlite_classes` (fact 11). **(detail)** The bindings are `EVENT_STORE` for `EventStore` and `USERS_READ_MODEL` for `UsersReadModel`.
- **D-62** Each read-model class uses one named instance. **(detail)** The name is `'global'`. The Worker gets a new stub for each call, for example `env.USERS_READ_MODEL.getByName('global')`. The reason: a stub keeps the error of a failed start (fact 13).
- **D-63** The constructor of a read-model class calls `runMigrations(ctx.storage, migrations)`. **(detail)** The call is inside `ctx.blockConcurrencyWhile()`. The constructor does not catch an error from `runMigrations()`. Both rules come from the durable-migrations README.
- **D-64** The migrations of a read-model class are in one file next to the class, with the name `<Class>.migrations.js`. An example is `src/read-models/UsersReadModel.migrations.js`. **(detail)** The file starts with `// @ts-check` and exports one object literal `migrations`. The class imports it by its name. The keys are descriptive snake_case names, for example `create_users`. `AGENTS.md` gives all rules of the section Rules of the durable-migrations README.
- **D-65** **(detail)** A read-model class has RPC methods for the projections and RPC methods for the query handlers. Each method returns plain JSON values.

## Zeg middleware

- **D-70** The kit uses the three middleware functions of the Zeg example Worker (`examples/basic-worker/` of `otar/zeg`), in this order: `logDispatch`, `background`, `traceDispatch`. The kit changes `logDispatch`: it writes JSON objects, and it does not write errors (D-72). **(detail)** The files are in `src/middleware/`, outside the glob folders.
- **D-71** **(detail)** `background` runs a command with `static background = true` through `waitUntil()`. The caller does not wait, and nothing runs the command again after an error. The example has no background command. `AGENTS.md` says: use a background command only for work whose loss after an error is acceptable. `AGENTS.md` also says: never use a background command in a consumer (D-59).
- **D-72** `logDispatch` writes one JSON object for each dispatch with `console.log()`. The object contains the kind, the key, the duration, and the result. In a request, only the route writes an error to the log: the full error for status 500, and `error.toJSON()` for a `ConsumerError` (D-44). **(detail)** For a failed dispatch, the result contains the name of the error class and its `code`, if it has one. `traceDispatch` makes a span for each dispatch. The spans record data only when a project enables traces (D-77).

## Cloudflare configuration

- **D-74** The kit uses version 1 of `@cloudflare/vite-plugin` and `wrangler.jsonc`. **(detail)** The reason: version 2 is a release candidate, and it reads `cloudflare.config.ts`, a TypeScript file (fact 12).
- **D-75** **(detail)** `compatibility_date` is `2026-11-01`, the newest date that durable-events tested. The kit sets no compatibility flags. The reason: from the date `2026-08-04`, `nodejs_compat` is on by default (fact 22).
- **D-76** **(detail)** `vite.config.js` sets `build.rolldownOptions.output.keepNames` to `true`. The build does not minify. The reason: durable-events stores class names, and a build without `keepNames` can change them (fact 8).
- **D-77** **(detail)** `wrangler.jsonc` enables observability (logs). Traces stay off. `README.md` shows how to enable traces. Each log line that the kit code writes is one JSON object, with `console.log()`, `console.warn()`, or `console.error()`. The log lines of the libraries stay as the libraries write them.
- **D-78** The Worker serves static assets from `public/`. The API is under `/api`. **(detail)** `public/` contains one `index.html` that describes the API. `wrangler.jsonc` sets `assets.run_worker_first` to `["/api/*"]`. It sets no `assets.directory`, because the Vite plugin sets it (fact 14). It sets no `assets.binding`, because no code of the Worker reads the assets. A request outside `/api` that matches no asset goes to the Worker, and the Worker returns 404 (D-40).
- **D-79** **(detail)** A cron trigger runs every 5 minutes (`*/5 * * * *`). `scheduled()` calls `redeliver({ limit: 50 })`, writes each error to the log, and writes a warning if `stats().stoppedDeliveries` is more than 0. These values come from the cron example of the durable-events README, section Redeliver. The default `limit` of `redeliver()` is 100. `redeliver()` throws a `USAGE` error if there are no consumers (fact 23). Thus a project that removes all consumers also removes the cron trigger and `scheduled()` (D-112).

## Types, lint, and format

- **D-80** The kit checks its JavaScript with TypeScript. `jsconfig.json` sets `checkJs` to `true` and `strict` to `false`. The command is `tsc --noEmit -p jsconfig.json`. **(detail)** `compilerOptions.types` is `["vite/client", "@cloudflare/vitest-plugin/types"]`. `include` contains `src`, `test`, and `worker-configuration.d.ts`. In each consumer, the method `handle(event)` has the JSDoc type `import('durable-events').Recorded` for `event`.
- **D-81** `worker-configuration.d.ts` comes from `wrangler types`, and it is in the repository. The check command runs `wrangler types --check`. Thus the file must match `wrangler.jsonc`. **(detail)** `.prettierignore` contains `worker-configuration.d.ts`. `wrangler types --check` also compares the workerd version in the header of the file. Thus after a change of `wrangler.jsonc` or an update of `wrangler`, `npx wrangler types` must run again.
- **D-82** The check command `npm run check` runs `tsc --noEmit` and `wrangler types --check` (D-80, D-81). The work of an agent is done only when this command passes. **(detail)** The check command also runs lint, the format check, the tests, and the build.
- **D-83** **(detail)** The kit uses ESLint with a flat configuration, and Prettier. The rule `no-dupe-keys` is on. The rule `sort-keys` is off. The reason: sorted keys in a `migrations` object change the order of the migrations, and then the history check of durable-migrations fails. The rule `curly` is `all`, as in Zeg.

## Tests

- **D-85** **(detail)** The tests run in one Vitest project, with `@cloudflare/vitest-plugin`, in workerd. `vitest.config.js` uses `cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' } })`. The tests are in `test/`, with the same folders as `src/`.
- **D-86** **(detail)** The test layers:

  | Layer | Method |
  |---|---|
  | Aggregate | `fromHistory()`, then a method, then `unsavedEvents` |
  | Consumer | `testEvent()`, then `handle()` |
  | Read-model class | A new object runs all migrations, and each RPC method works |
  | Route | `exports.default.fetch()` from `'cloudflare:workers'`, with a setup file that imports `'cloudflare:test'` |
  | Cron | `exports.default.scheduled()` from `'cloudflare:workers'`: `scheduled()` calls `redeliver()` and `stats()` |

  Phase 2 gives a form of the `scheduled()` call that passes the type check (D-80).
- **D-87** **(detail)** `npm run coverage` writes a coverage report with `@vitest/coverage-istanbul`. The reason: the Workers Vitest plugin does not support V8 coverage (fact 24). The report has no threshold, and the check command does not run it.

## CI and deploy

- **D-90** A GitHub Actions workflow runs `npm ci` and `npm run check` on each push and each pull request. **(detail)** It uses the Node.js version of `.nvmrc`.
- **D-91** The deploy is manual: `npm run deploy` runs `vite build`, then `wrangler deploy`. `README.md` has a recipe for a deploy from GitHub Actions.
- **D-92** Before the kit release, one test deploy runs from the work session. A smoke test sends requests with `curl` to all routes and to `index.html`. It also makes sure, through the Cloudflare API, that the cron trigger exists on the deployed Worker. **(detail)** The steps:
  1. The work session reads its network policy. If the policy blocks `api.cloudflare.com` or the `workers.dev` host of the Worker, the work session asks the owner.
  2. The owner gives a Cloudflare API token through the secure credential form of the session. The token never appears in the chat or in a file.
  3. The Worker gets a temporary name, for example `morning-fire-smoke-test`.
  4. The work session deploys the Worker and runs the smoke test.
  5. After the test, the work session deletes the Worker and its Durable Object data.
- **D-93** The kit has no Wrangler environments. Local development and production use the same configuration in `wrangler.jsonc`. The kit needs no secrets. `README.md` shows `.dev.vars` and `wrangler secret put` for later secrets. It also has a recipe for a staging environment with `CLOUDFLARE_ENV`.

## Documentation

- **D-73** `README.md` shows the admin calls as code recipes. These recipes are for people only (D-04). The recipes for `forget()`, for an upcaster with `formerNames`, and for `ETag` with `If-Match` are for both groups. Thus they are in `AGENTS.md`, and `README.md` links to them (D-112).
- **D-110** `README.md` is for people. It contains the purpose, the quick start, the architecture, the commands, and the folder layout. It also contains the deploy, the recipes for people (D-17, D-73, D-77, D-91, D-93), and the version list (D-13). It also gives the steps to rename a project (D-06), and links to the rules for both groups (D-04).
- **D-111** `AGENTS.md` is for coding agents. It contains these parts:
  - the commands
  - the jobs of the libraries (D-20)
  - a checklist of rules
  - step-by-step recipes (D-112)
  - the definition of done (D-82)
  - a list of forbidden actions
  - a digest of the library rules (D-113).
- **D-112** **(detail)** The recipes in `AGENTS.md` are:
  - add a command
  - add a query
  - add an event
  - add a consumer (with the rules of D-59)
  - add a read-model class
  - add a migration
  - add a route
  - change an event, with an upcaster and `formerNames` (D-73)
  - erase personal data with `forget()` (D-73)
  - guard against lost updates with `ETag` and `If-Match` (D-73)
  - remove the example. If the project removes all consumers, this recipe also removes the cron trigger and `scheduled()` (D-79). It keeps one pair of each kind, or it removes the option of that kind from `Zeg()` (D-122).
- **D-113** The digest of each library rule links to `node_modules/<package>/README.md` and to the docs on GitHub at the pinned commit (D-10). **(detail)** The digest covers the three libraries. The checklist of `AGENTS.md` gives the rules of the kit for zod and itty-router (D-32, D-40).
- **D-114** `AGENTS.md` shows the place for authentication: the route checks the request and puts the ID of the end user into the message.
- **D-115** `CLAUDE.md` contains only the line `@AGENTS.md`. The owner allows this file as an exception to the personal rule about `CLAUDE.md`. **(detail)** The reason: Claude Code before version 2.1.277 reads only `CLAUDE.md`, and the import gives `AGENTS.md` to it. Also, if both files exist, Claude Code reads only `CLAUDE.md` (fact 15).
- **D-116** This file, `docs/decisions.md`, stays in the kit for later agents.
- **D-117** All documents and code comments use ASD-STE100 Simplified Technical English.
- **D-118** **(detail)** `AGENTS.md` gives two facts about the dev server (fact 18). First, `vite dev` prints the endpoints of the Local Explorer API for agents. Second, when an agent stops the server, it must also stop the Vite child process.

## Folder layout

- **D-120** **(detail)** The folders are flat by kind. Phase 2 gives each file.

  ```
  public/               static assets
  src/
    index.js            Zeg(), setupDurableEvents(), exports, fetch(), scheduled()
    http/               router, routes, error responses
    commands/           Zeg pairs only: X.js and XHandler.js
    queries/            Zeg pairs only
    aggregates/         XAggregateRoot.js
    events/             one class in each file, class name = file name
    consumers/          NN-Name.js: projections and reactors
    read-models/        X.js and X.migrations.js for each read-model class
    middleware/         Zeg middleware functions
    lib/                helpers and shared zod schemas
  test/                 the same folders as src/
  docs/decisions.md     this file
  ```

- **D-121** **(detail)** Only Zeg pairs are in `src/commands/` and `src/queries/`. Helpers and shared zod schemas are in `src/lib/`. The reason: Zeg stops the Worker if a file in its glob output is not part of a pair (fact 4). The glob folders of Zeg and of durable-events are different folders, because the two libraries need different glob forms (fact 3).
- **D-122** **(detail)** The kit keeps at least one pair in `src/commands/` and one in `src/queries/`. If a project removes all pairs of one kind, it must also remove the option of that kind from `Zeg()`. The reason: Zeg stops the Worker for a glob output with no files (fact 4).

## Process

- **D-130** The work has three phases. After each phase, the work stops until the owner approves the phase.
  1. Phase 1 writes this file.
  2. Phase 2 writes `docs/syntax.md`: each file of the kit, and the syntax of each file. This file is a work file for the approval of the owner. Phase 3 deletes it before the pull request.
  3. Phase 3 writes the code, the tests, `README.md`, `AGENTS.md`, and `CLAUDE.md`, and it runs the test deploy (D-92).
- **D-131** Commits, pushes, and pull requests occur only when the owner asks.
- **D-132** The work branch is `feat/starter-kit`. The branch `main` gets one first commit with `LICENSE` and `.gitignore`. The pull request goes from `feat/starter-kit` to `main`.
- **D-133** The author and the committer of each commit are `Otar Chekurishvili <otar@hey.com>`. Commit messages, code comments, and documents contain no attribution to AI tools. Thus a commit has no `Co-Authored-By` line for an AI tool, and a document has no "generated with" text. A commit message has the form `<type>: <description>`. D-131 and D-133 come from the personal rules of the owner.

## Facts

The facts come from the examination of the libraries, from the spike, and from the review kit, on 2026-12-05.

1. The spike ran on Node.js 22.23.5. It passed these steps: the install, `vite build`, `vite dev`, `vite preview`, and 4 of 4 tests in workerd. No library code changed. The scope of the spike was smaller than the kit:
   - It used the versions of D-13, except itty-router: the spike had no router.
   - It installed the three libraries from local folders (`file:`), not as git dependencies (D-10). The tools had `^` ranges.
   - Its `wrangler.jsonc` used the field `migrations`, not `exports`.
   - Its tests called `worker.fetch()` of the imported entry, not `exports.default.fetch()`.
   - It had no static assets and no cron trigger.
2. `npm view` gives 404 for `@otar/zeg`, `durable-events`, and `durable-migrations`.
3. Zeg needs `import.meta.glob(..., { eager: true })` without the `import` option (`otar/zeg` `src/zeg.js` lines 184-189, D-07 of Zeg). durable-events needs `{ eager: true, import: 'default' }` (durable-events `README.md`, section Quick start).
4. Each file in a Zeg glob output must be part of a pair (D-10 of Zeg). A glob output with no files stops the Worker (`src/zeg.js` lines 173-176, D-09 of Zeg).
5. Zeg rejects a plain object as a message (D-27 of Zeg). A middleware function cannot give a changed message to the handler, because `next()` has no arguments (D-83 of Zeg).
6. `EventStore` has no constructor. It creates the tables `events`, `deliveries`, and `forgotten` with `CREATE TABLE IF NOT EXISTS` at the first write (durable-events `src/event-store.js` lines 3-39). In the spike, a subclass with a migration that created a table named `events` broke `save()`. A subclass method named `load`, `append`, or `stats` replaces a library RPC method.
7. The design log of durable-events plans a future table for its schema version, without a name (durable-events `docs/syntax-plan.md` line 853). durable-migrations keeps its history in the table `_migrations`. Thus a future library table can have the same name.
8. A build with minify and without `keepNames` does not start (spike). Without `keepNames`, Rolldown can also rename a class if two modules use the same class name. The durable-events docs call this a known bundler behavior, but no test covered it (durable-events `docs/syntax-plan.md` section 7.4).
9. `zod` and `zod/mini` run in workerd with no eval warning. zod checks `navigator.userAgent` for `Cloudflare` and then does not use `new Function` (`zod/v4/core/util.js` line 224). A `zod/mini` error is not `instanceof ZodError` (spike).
10. After minify and gzip with Rolldown, `zod` is 24 KB and `zod/mini` is 5 KB.
11. Cloudflare calls the Wrangler field `migrations` legacy. The field `exports` declares Durable Object classes. The two fields are mutually exclusive. After a Worker uses `exports`, it cannot use `migrations` again (https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/).
12. `@cloudflare/vite-plugin` 2.0.0-rc.9 reads `cloudflare.config.ts` and deploys with `cf deploy` (https://developers.cloudflare.com/workers/vite-plugin/v2-beta/).
13. A stub keeps the error of a failed start of a Durable Object. The Worker must get a new stub (durable-migrations `docs/how-it-works.md` line 61).
14. The Vite plugin builds static assets if `public/` is not empty. The plugin sets `assets.directory` in the Wrangler file of the build output, `dist/<worker>/wrangler.json` (https://developers.cloudflare.com/workers/vite-plugin/reference/static-assets/).
15. Claude Code 2.1.277 or later reads `AGENTS.md` if no `CLAUDE.md` and no `CLAUDE.local.md` exist. If both `CLAUDE.md` and `AGENTS.md` exist, Claude Code reads only `CLAUDE.md`. A `CLAUDE.md` with the line `@AGENTS.md` imports `AGENTS.md` (https://code.claude.com/docs/en/memory).
16. `wrangler` 4.171.0 needs Node.js 22.12.0 or later. `vitest` 5.1.2 needs Node.js `^22.12.0 || ^24.0.0 || >=26.0.0` (`npm view <package> engines`).
17. After a `ConsumerError` from `save()`, the event store contains the events. The README says: do not run the command again. The next `save()` of the aggregate, or `redeliver()`, delivers the events (durable-events `README.md`, sections Errors and Delivery).
18. `vite dev` detects an AI agent and prints the endpoints of the Local Explorer API. A stop of the parent `npx` process does not stop the Vite child process (spike).
19. `@cloudflare/vitest-pool-workers` is deprecated, and it supports only Vitest 4 (`npm view @cloudflare/vitest-pool-workers deprecated`).
20. The review kit tested itty-router 5.0.24, the field `exports`, `exports.default.fetch()`, and `scheduled()` with `redeliver()` and `stats()` in workerd. 7 of its 8 tests passed. The eighth test sent a request that no route handles, and it got the error of fact 21. The review kit had no `finally` handler.
21. The export `Router` of itty-router 5.0.24 has the options `catch` and `finally`, but no default 404. For a request that no route handles, `router.fetch()` returns `undefined`, and workerd then gives status 500. Only `AutoRouter` adds a 404 handler (itty-router `Router.mjs`). In the review kit, a `finally` handler gave a 404 problem response for 5 of 5 unknown paths.
22. Wrangler 4.171.0 enables `nodejs_compat` by default for a `compatibility_date` of `2026-08-04` or later (`wrangler-dist/cli.js`, function `isNodejsCompatDefaultOn`). The three libraries import no `node:` module.
23. `redeliver()` throws a `USAGE` error if `setupDurableEvents()` got no consumers. Its default `limit` is 100 (durable-events `src/delivery.js`, functions `redeliver` and `requireConsumers`).
24. The Workers Vitest plugin does not support V8 coverage. It supports Istanbul coverage (https://developers.cloudflare.com/workers/testing/vitest-integration/known-issues/).

## History

- Revision 1, 2026-12-05: the first version, after six rounds of questions.
- Revision 2, 2026-12-05: corrections after three reviews of revision 1 (fidelity to the answers, technical facts, and STE), and the answers of round 7. The changes:
  - New terms: owner, kit release, end user, user, the three libraries, spike, review kit, ULID, glob folder, outside effect, version guard, admin call, and recipe. The section "Background facts" is now "Facts".
  - The answers of round 7:
    - the exception for an outside effect (D-22, D-58)
    - the retry rule of a create request (D-36)
    - no unique emails (D-53)
    - JSON dispatch logs, with errors only in the route (D-70, D-72)
    - `docs/syntax.md` only as a work file (D-130)
    - the four extras stay (D-13, D-92, D-93)
    - `<Class>.migrations.js` in a flat folder (D-64, D-120)
    - a rule for both groups in `AGENTS.md` (D-04, D-55, D-73).
  - The technical corrections:
    - the `finally` 404 of the router (D-40, D-78)
    - the `isUlid()` check of a path ULID (D-30, D-35)
    - `AGGREGATE_TYPE_MISMATCH` in the create flow (D-36, D-43)
    - the lease of a delivery (D-24)
    - the `engines.node` range (D-14)
    - the `jsconfig.json` settings (D-80) and `.prettierignore` (D-81)
    - the cron test layer (D-86) and the Istanbul coverage (D-87)
    - the cron trigger after the removal of all consumers (D-79, D-112)
    - the reasons of D-12, D-25, D-44, D-75, D-76, and D-115.
  - The **(detail)** mark now shows only the proposals, the details, and the library facts. The answers of the owner have no mark.
  - D-73 moved to the section "Documentation". Facts 1, 8, 14, 15, and 17 changed. Facts 20 to 24 are new. The old fact 18 (the limits of the Free plan) supported no decision, and it is removed.
