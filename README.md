<p align="center">
  <img src="docs/logo.svg" alt="The Morning Fire logo: a flame in front of a rising sun" width="140" />
</p>

<h1 align="center">Morning Fire</h1>

<p align="center">
  <strong>An event sourcing mini framework for Cloudflare Workers.</strong><br />
  Write small JavaScript classes, deploy one Worker, and keep the history of every change.
</p>

<p align="center">
  <a href="https://github.com/otar/morning-fire/actions/workflows/check.yml"><img src="https://github.com/otar/morning-fire/actions/workflows/check.yml/badge.svg?branch=main" alt="Check status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT" /></a>
</p>

In most apps, a user changes an email address and the old one is gone. Here, the change is saved as an event:

```js
const user = await UserAggregateRoot.load(userUlid);
await user.changeEmail('ada@example.com').save();
```

`save()` stores a `UserEmailChanged` event, then updates the data that your API reads, all in the same request. The old address stays in the history. If the update fails, the event is still safe, and the Worker tries again later.

You start with a working app, not an empty folder. It has a JSON API, an HTML page, input validation, clear errors, SQL migrations, and tests. Everything runs in one Worker, so you have no database server or queue to set up. There is no TypeScript build step either.

## Why Morning Fire?

In _Blue Eye Samurai_, a swordmaker's former apprentice comes back to the forge with a broken sword. She tries to make new steel. It crumbles, and she starts to think the problem is her. "Then what do I do?" she asks her old teacher.

> "I only know how to make swords.  
> Each morning, I start a fire.  
> And begin again."
>
> The Swordmaker, season 1, episode 7

What stayed with me was _each morning_. She asks how to get through a terrible day. He tells her what he does on an ordinary one.

Software is like that. There's always another revision, or the project pivots, and we begin again. The philosophy of Morning Fire is that starting again should be easy.

That's why it's built on event sourcing. It stores every change as an event instead of overwriting the old data. The steel can still crumble, but the history stays, and you can replay it into the next version. Then starting again is just another morning.

## Quick start

You need npm and Node.js 24 (24.14 or later) or 26 and up.

```sh
git clone https://github.com/otar/morning-fire.git my-app
cd my-app
npm install
npm run dev
```

You can also click "Use this template" on GitHub and clone your own copy.

The app now runs on `http://localhost:5173`. Open a second terminal and add a user:

```sh
curl -X POST http://localhost:5173/api/users \
  -H 'content-type: application/json' \
  -d '{"email":"ada@example.com"}'

# {"ulid":"01KBY8Z3J5R7T9VWXYZ0123456"}
```

Copy the `ulid` from your response. Then change the email address and read the user back:

```sh
ID=01KBY8Z3J5R7T9VWXYZ0123456

curl -X PUT http://localhost:5173/api/users/$ID/email \
  -H 'content-type: application/json' \
  -d '{"email":"countess@example.com"}'

curl http://localhost:5173/api/users/$ID

# {"ulid":"01KBY8Z3J5R7T9VWXYZ0123456","email":"countess@example.com"}
```

The same user has a web page at `http://localhost:5173/users/<ulid>`.

## One feature, start to finish

This is the code behind that `PUT` request, without the imports and comments.

The **event** says what happened:

```js
// src/events/UserEmailChanged.js
export default class UserEmailChanged {
  constructor({ email }) {
    this.email = email;
  }
}
```

The **aggregate** holds the rules and records the event:

```js
// src/aggregates/UserAggregateRoot.js
export default class UserAggregateRoot extends AggregateRoot {
  changeEmail(email) {
    if (this.version === 0) {
      throw Object.assign(new Error('The user does not exist.'), { code: 'NOT_FOUND' });
    }
    if (email === this.email) {
      return this;
    }
    return this.recordThat(new UserEmailChanged({ email }));
  }
}
```

The **command handler** loads the user, makes the change, and saves it:

```js
// src/commands/ChangeUserEmailHandler.js
export default class ChangeUserEmailHandler {
  async handle({ userUlid, email }) {
    const user = await UserAggregateRoot.load(userUlid);
    await user.changeEmail(email).save();
  }
}
```

The **route** and its **controller** check the input and send the command:

```js
// src/http/routes/api.js
router.put(named('api.users.email', '/users/:ulid/email'), changeUserEmailController);

// src/http/controllers/api/users.js
export async function changeUserEmailController(request) {
  const body = z.object({ email: z.email() }).parse(await request.json().catch(() => null));
  await command(new ChangeUserEmail({ userUlid: request.params.ulid, email: body.email }));
  return new Response(null, { status: 204 });
}
```

You do not need a `try` block here. A bad email address gets a 400 that names the field, and an unknown user gets a 404.

The **test** needs no mocks and no database. Start from past events, call a method, and look at the new event:

```js
// test/aggregates/UserAggregateRoot.test.js
const user = UserAggregateRoot.fromHistory(ulid(), [
  new UserRegistered({ email: 'a@example.com' }),
]);

user.changeEmail('b@example.com');

expect(user.unsavedEvents[0]).toBeInstanceOf(UserEmailChanged);
```

## Change your mind later

Say you want a list of signups per day, and your app is already a year old. Write a projection, which is a class that turns events into rows. Then give it the events you already have:

```js
await replay({ consumers: [SignupsProjection] });
```

Your new list covers the whole year. The manual shows [how to run a replay](docs/manual.md#replay).

## Works well with coding agents

- [AGENTS.md](AGENTS.md) tells your agent how the project works. Claude Code reads it too.
- The [recipes](docs/recipes/) are step-by-step guides with full code, for example to add an event, a route, or a migration.
- ESLint checks the architecture. If a controller reads the database directly, the lint fails.
- `npm run check` runs the lint, the types, the tests, and the build. Your agent is done when it passes.

## Everyday scripts

| Script           | What it does                                                  |
| ---------------- | ------------------------------------------------------------- |
| `npm run dev`    | Starts the app on `http://localhost:5173`                     |
| `npm test`       | Runs the tests in the Workers runtime                         |
| `npm run fix`    | Fixes lint problems, formats the code, and updates the types  |
| `npm run check`  | Runs every check, the same as CI                              |
| `npm run deploy` | Builds and deploys the Worker. Run `npx wrangler login` first |

## What is inside

| Part | Job |
| --- | --- |
| [durable-events](https://github.com/otar/durable-events) | Stores events in a Durable Object and delivers them to your code |
| [Zeg](https://github.com/otar/zeg) | Sends each command and query to its handler |
| [durable-migrations](https://github.com/otar/durable-migrations) | Runs the SQL migrations |
| [itty-router](https://github.com/kwhitley/itty-router) and [zod](https://github.com/colinhacks/zod) | Handle routes and check input |
| [Vite](https://github.com/vitejs/vite) and [Vitest](https://github.com/vitest-dev/vitest) | Run the dev server, the build, and the tests |

Login, CORS, and rate limits are not included. When you need login, [AGENTS.md](AGENTS.md#authentication) shows where it goes.

## Before you go to production

These are hard to undo, so read them before your first deploy:

- Stored events cannot move to another event store instance. [Choose your instances](AGENTS.md#event-store-instances) first.
- A stored event cannot be changed or erased. [Plan for personal data](AGENTS.md#personal-data) before you store any. The example already stores email addresses.
- Old code cannot read new kinds of events. [Do not roll back](AGENTS.md#rollbacks) past a deploy that stored them.

## Learn more

- [The manual](docs/manual.md) covers the API, the architecture, deploys, secrets, staging, and more.
- [Change an event](docs/recipes/change-an-event.md) without breaking the old ones.
- [Guard against lost updates](docs/recipes/guard-against-lost-updates.md) when two people edit the same thing.
- [Remove the example](docs/recipes/remove-the-example.md) and [rename the project](docs/manual.md#rename-a-project) when you start your own app.
- [morning-fire-todo](https://github.com/otar/morning-fire-todo) is a demo app with login, HTML pages, and a JSON API.
- [Decisions](docs/decisions.md) gives the reason for each rule.

## License

[MIT](LICENSE)
