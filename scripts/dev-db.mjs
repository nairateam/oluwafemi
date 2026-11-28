// Local PostgreSQL for development, using real Postgres binaries from `embedded-postgres`.
// Data lives in ./.postgres (git-ignored). Keep this running while you use `pnpm dev`.
// For production, point DATABASE_URL at a hosted Postgres (e.g. Neon) instead.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATABASE = "portfolio";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseDir = path.join(root, ".postgres");
// 5433, so it can run beside other local projects that use Postgres' default 5432.
const port = Number(process.env.DEV_DB_PORT ?? 5433);

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "postgres",
  password: "postgres",
  port,
  persistent: true,
  // UTF-8 everywhere, so characters like "—" and "₦" survive on Windows too.
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

if (!existsSync(path.join(databaseDir, "PG_VERSION"))) {
  console.log("Initialising local Postgres in .postgres …");
  await pg.initialise();
}

await pg.start();

try {
  await pg.createDatabase(DATABASE);
  console.log(`Created database '${DATABASE}'.`);
} catch {
  // Already exists.
}

console.log(`Postgres ready: postgres://postgres:postgres@127.0.0.1:${port}/${DATABASE}`);

const shutdown = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
