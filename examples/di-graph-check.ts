import "reflect-metadata";
import { Container, describeToken } from "loopzero-di";

const container = new Container({
  providers: [
    { provide: "CONFIG", useValue: { url: "memory://app" } },
    { provide: "DB", useFactory: async (config: { url: string }) => ({ config }), inject: ["CONFIG"] },
    { provide: "STORE", useExisting: "DB" },
    { provide: "USERS", useFactory: (db: object) => ({ db }), inject: ["STORE"] },
    { provide: "MAILER", useFactory: (smtp: object) => ({ smtp }), inject: ["SMTP"] }, // SMTP is never registered
    { provide: "AUDIT", useFactory: (billing: object) => ({ billing }), inject: ["BILLING"] },
    { provide: "BILLING", useFactory: (audit: object) => ({ audit }), inject: ["AUDIT"] },
  ],
});

// analyze() reads the registrations. It builds nothing and does not freeze the container.
const graph = container.analyze();

for (const node of graph.nodes) {
  console.log(`node ${describeToken(node.token)} scope=${node.scope} isAsync=${node.isAsync}`);
}

const missing = graph.edges.filter((edge) => !container.has(edge.to));
for (const edge of missing) {
  console.log(`missing: ${describeToken(edge.from)} needs ${describeToken(edge.to)}`);
}

for (const cycle of graph.cycles) {
  console.log(`cycle: ${cycle.map(describeToken).join(" -> ")}`);
}

container.register({ provide: "SMTP", useValue: { host: "localhost" } });
console.log(`registered SMTP after analyze(): ${container.has("SMTP")}`);

if (graph.cycles.length > 0) {
  console.log("boot check failed: fix the cycles before the first resolve");
}
