import { eq, gt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { OrmValidationError, createRepository } from "loopzero-orm";

// 1. Describe the table with Drizzle.
const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  stars: integer("stars").notNull().default(0),
});

// 2. Open a database and create the table. loopzero-orm never creates or migrates tables.
const db = drizzle(":memory:");
db.$client.exec(
  "CREATE TABLE notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, stars INTEGER NOT NULL DEFAULT 0)",
);

// 3. One repository per table.
const notesRepo = createRepository(db, notes);

const first = await notesRepo.insert({ title: "Buy milk" });
const second = await notesRepo.insert({ title: "Ship the release", stars: 5 });
console.log("insert   ->", first);
console.log("insert   ->", second);

console.log("findById ->", await notesRepo.findById(2));
console.log("findById ->", await notesRepo.findById(99), "(no row)");

console.log("update   ->", await notesRepo.update(1, { stars: 3 }));
console.log("findMany ->", await notesRepo.findMany(gt(notes.stars, 2)));

await notesRepo.delete(1);
console.log("delete   -> rows left:", (await notesRepo.findMany()).length);

// query() returns Drizzle's select builder for this table, typed unknown. Cast it to chain on it.
const selectNotes = () => db.select().from(notes);
const builder = notesRepo.query() as ReturnType<typeof selectNotes>;
console.log("query()  ->", await builder.where(eq(notes.stars, 5)).limit(1));

// The repository refuses an update that matches no row, and an id it cannot use.
for (const attempt of [() => notesRepo.update(1, { stars: 4 }), () => notesRepo.findById("")]) {
  try {
    await attempt();
  } catch (err) {
    if (err instanceof OrmValidationError) console.log(`${err.name}: ${err.message}`);
    else throw err;
  }
}
