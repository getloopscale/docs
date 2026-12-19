import "reflect-metadata";
import { Container, Injectable, Scope } from "loopzero-di";

// The classes with constructor parameters are built inside useFactory: most get their arguments
// from an inject list, and RequestContext reads the request seed with container.requestSeed().
// That wiring needs no decorator metadata, so this file runs under tsx as well as tsc.

interface Order {
  id: number;
  customer: string;
  item: string;
}

class Database {
  private readonly rows: Order[] = [];

  static async connect(url: string): Promise<Database> {
    await new Promise((resolve) => setTimeout(resolve, 10)); // stands in for a network handshake
    console.log(`db: connected to ${url}`);
    return new Database();
  }

  insert(customer: string, item: string): Order {
    const order = { id: this.rows.length + 1, customer, item };
    this.rows.push(order);
    return order;
  }

  count(): number {
    return this.rows.length;
  }

  async dispose(): Promise<void> {
    console.log("db: closed");
  }
}

@Injectable()
class AuditLog {
  readonly entries: string[] = [];

  dispose(): void {
    console.log(`audit: flushed ${this.entries.length} entries`);
  }
}

class OrderRepository {
  constructor(private readonly db: Database) {}

  save(customer: string, item: string): Order {
    return this.db.insert(customer, item);
  }
}

class RequestContext {
  constructor(readonly customer: string) {}

  dispose(): void {
    console.log(`request: context of ${this.customer} released`);
  }
}

class OrderService {
  constructor(
    private readonly repo: OrderRepository,
    private readonly ctx: RequestContext,
    private readonly audit: AuditLog,
  ) {}

  place(item: string): Order {
    const order = this.repo.save(this.ctx.customer, item);
    this.audit.entries.push(`${this.ctx.customer} placed #${order.id}`);
    return order;
  }
}

const container = new Container({
  providers: [
    { provide: "DATABASE_URL", useValue: "memory://orders" },
    {
      provide: Database,
      useFactory: (url: string) => Database.connect(url),
      inject: ["DATABASE_URL"],
    },
    AuditLog,
    {
      provide: OrderRepository,
      useFactory: (db: Database) => new OrderRepository(db),
      inject: [Database],
    },
    {
      provide: RequestContext,
      scope: Scope.REQUEST,
      useFactory: () => new RequestContext(container.requestSeed<string>()),
    },
    {
      provide: OrderService,
      useFactory: (repo: OrderRepository, ctx: RequestContext, audit: AuditLog) =>
        new OrderService(repo, ctx, audit),
      inject: [OrderRepository, RequestContext, AuditLog],
    },
  ],
});

const services: OrderService[] = [];

async function handle(customer: string, item: string): Promise<void> {
  await container.runInRequest(
    async () => {
      const service = await container.resolveAsync(OrderService);
      services.push(service);
      const order = service.place(item);
      console.log(`request: ${customer} ordered ${item} as #${order.id}`);
    },
    { seed: customer },
  );
}

await handle("ada", "keyboard");
await handle("grace", "monitor");

const db = await container.resolveAsync(Database);
console.log(`orders stored: ${db.count()}`);
console.log(`one OrderService per request: ${services[0] !== services[1]}`);

await container.dispose();
console.log("container disposed");
