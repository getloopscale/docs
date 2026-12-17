import { drizzle as drizzleSync } from "drizzle-orm/better-sqlite3";
import { drizzle as drizzleProxy } from "drizzle-orm/sqlite-proxy";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import {
  OrmConfigurationError,
  Transactional,
  bindDataSourceToInstance,
  createRepository,
  type DataSource,
} from "loopzero-orm";

const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  balance: integer("balance").notNull(),
});

// One better-sqlite3 connection, reached through Drizzle's own driver for it.
const syncDb = drizzleSync(":memory:");
const sqlite = syncDb.$client;
sqlite.exec("CREATE TABLE accounts (id TEXT PRIMARY KEY, balance INTEGER NOT NULL)");

// @Transactional needs a driver whose transactions are asynchronous. Drizzle's sqlite-proxy
// driver is one; here it forwards each statement to the better-sqlite3 connection above.
const db = drizzleProxy(async (query, params, method) => {
  const statement = sqlite.prepare(query);
  if (method === "run") {
    statement.run(...params);
    return { rows: [] };
  }
  const rows = statement.raw().all(...params) as unknown[][];
  return { rows: method === "get" ? rows[0] : rows };
});

const accountsRepo = createRepository(db, accounts);
await accountsRepo.insert({ id: "alice", balance: 100 });
await accountsRepo.insert({ id: "bob", balance: 0 });

class Bank {
  async transfer(from: string, to: string, amount: number) {
    const source = await accountsRepo.findById(from);
    const target = await accountsRepo.findById(to);
    if (!source || !target) throw new Error("unknown account");
    await accountsRepo.update(from, { balance: source.balance - amount });
    await accountsRepo.update(to, { balance: target.balance + amount });
    if (source.balance < amount) throw new Error("insufficient funds");
  }
}
// The same as writing @Transactional() above transfer(). Decorator syntax needs
// "experimentalDecorators": true in tsconfig.json; applying it as a call runs anywhere.
const descriptor = Object.getOwnPropertyDescriptor(Bank.prototype, "transfer")!;
Object.defineProperty(Bank.prototype, "transfer", Transactional()(Bank.prototype, "transfer", descriptor) ?? descriptor);

const bank = new Bank();
const dataSource: DataSource = { name: "default", dialect: "sqlite", schema: { accounts }, db };
bindDataSourceToInstance(bank, dataSource);

const balances = async () => (await accountsRepo.findMany()).map((a) => `${a.id}=${a.balance}`).join(" ");

await bank.transfer("alice", "bob", 30);
console.log("after transfer of 30: ", await balances());

try {
  await bank.transfer("alice", "bob", 500);
} catch (err) {
  console.log("transfer of 500 threw:", (err as Error).message);
}
console.log("after the rollback:   ", await balances());

// The same class on better-sqlite3 directly: refused before the method body runs.
const syncBank = new Bank();
bindDataSourceToInstance(syncBank, { ...dataSource, db: syncDb });
try {
  await syncBank.transfer("alice", "bob", 1);
} catch (err) {
  if (err instanceof OrmConfigurationError) console.log(`${err.name}: ${err.message.slice(0, 110)}...`);
  else throw err;
}
console.log("unchanged:            ", await balances());
