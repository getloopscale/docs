import { SQL, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { exportSchema, exportSchemas } from "loopzero-orm/schema-export";

const tasks = sqliteTable("todo_tasks", {
  id: text("id").primaryKey(),
  title: text("title", { length: 120 }).notNull(),
  status: text("status", { enum: ["open", "done"] }).notNull().default("open"),
  estimate: integer("estimate"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

const schema = exportSchema(tasks);

// A default written in SQL is copied into the schema as a Drizzle SQL object.
// Remove it before the schema leaves your process.
for (const property of Object.values(schema.properties)) {
  if (property.default instanceof SQL) delete property.default;
}
console.log(JSON.stringify(schema, null, 2));

// exportSchemas keys each schema by the table's name in the database.
console.log(Object.keys(exportSchemas({ tasks })));
