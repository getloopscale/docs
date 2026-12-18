import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { buildDbCommands, buildDevtoolsTab, drizzleDb, renderDrizzleConfig } from "loopzero-plugin-db-drizzle";

// A project folder under the temporary directory, so the generated config lands there.
const project = mkdtempSync(join(tmpdir(), "db-drizzle-"));

const db = drizzleDb({
  driver: "postgres",
  url: "postgres://app:s3cret@localhost:5432/app",
  configPath: join(project, ".loopzero", "drizzle.config.ts"),
  seedScript: "./db/seed.ts",
});
console.log("plugin:", db.name, "| kind:", db.kind);
console.log("defaults:", JSON.stringify({
  urlEnv: db.options.urlEnv,
  schemaPath: db.options.schemaPath,
  migrationsPath: db.options.migrationsPath,
  studioPort: db.options.studioPort,
}));

// The command for each verb. The config path is printed relative to the project folder.
console.log("\ncommands:");
for (const command of buildDbCommands(db.options)) {
  let argv: string;
  try {
    argv = command.buildArgs().join(" ").replace(project, "<project>");
  } catch (err) {
    argv = `throws: ${(err as Error).message.split(".")[0]}`;
  }
  const force = command.requiresForce ? " (needs --force)" : "";
  console.log(`  ${command.verb.padEnd(8)} ${command.kind.padEnd(23)} ${argv}${force}`);
}

// The URL travels in env, never in argv or in the file.
const migrate = buildDbCommands(db.options).find((c) => c.verb === "migrate")!;
console.log("\nmigrate env keys:", Object.keys(migrate.env).join(", "));

// What a runner writes before it spawns a "drizzle-kit-with-config" verb.
mkdirSync(dirname(db.options.configPath), { recursive: true });
writeFileSync(db.options.configPath, renderDrizzleConfig(db.options));
const config = readFileSync(db.options.configPath, "utf8");
console.log("\n.loopzero/drizzle.config.ts:");
console.log(config.trimEnd());
console.log("\nconfig contains the password:", config.includes("s3cret"));

// Without a url there is nothing to render.
try {
  renderDrizzleConfig(drizzleDb({ driver: "sqlite" }).options);
} catch (err) {
  console.log("\nno url:", (err as Error).message);
}

console.log("\nstudio tab:", buildDevtoolsTab(db.options).studioUrl);
