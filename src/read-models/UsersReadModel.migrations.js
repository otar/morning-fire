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
