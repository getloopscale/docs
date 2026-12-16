import { setDiagnosticsSink } from "loopzero-sdk";
import {
  type A2AMessage,
  createHttpMailboxHandler,
  generateA2AIdentity,
  httpMailboxTransport,
  MessageBus,
  sealedTransport,
} from "loopzero-sdk/a2a";

// One HTTP mailbox both agents share. In production it runs behind a server; here `fetchImpl`
// hands each request straight to the handler, so the example needs no port.
const mailbox = createHttpMailboxHandler({ token: "shared-mailbox-token" });
const stored: A2AMessage[] = [];
const fetchImpl: typeof fetch = async (input, init) => {
  const request = new Request(input, init);
  if (request.url.endsWith("/put")) stored.push((await request.clone().json()).message);
  return mailbox(request);
};
const wire = httpMailboxTransport({ baseUrl: "http://localhost:8787/a2a", token: "shared-mailbox-token", fetchImpl });

// Each agent has a key pair and knows the other's public key under a name it chose.
const billing = generateA2AIdentity();
const shipping = generateA2AIdentity();

const billingBus = new MessageBus({
  transport: sealedTransport(wire, { identity: billing, trustedPeers: new Map([["shipping", shipping.publicKey]]) }),
});
const shippingBus = new MessageBus({
  transport: sealedTransport(wire, { identity: shipping, trustedPeers: new Map([["billing", billing.publicKey]]) }),
});

shippingBus.register("shipping", (msg) => {
  console.log(`shipping received ${msg.type} from ${msg.from}:`, msg.payload);
});

// "shipping" has no handler on billingBus, so the bus seals the message and puts it in the mailbox.
await billingBus.send("billing", "shipping", { type: "order.paid", payload: { order: "A-1001", total: 42 } });

const envelope = stored[0];
console.log("mailbox holds type:", envelope?.type);
console.log("plaintext visible to the mailbox:", JSON.stringify(envelope).includes("A-1001"));

// The receiving side polls the mailbox and opens what it finds.
console.log("delivered:", await shippingBus.pump());

// Put the same envelope back: the sequence number was already used, so it is dropped.
const drops: string[] = [];
setDiagnosticsSink((line) => drops.push(line.trim()));
await wire.send(envelope as A2AMessage);
console.log("delivered after replay:", await shippingBus.pump());
console.log("dropped:", drops.map((line) => line.replace(/^\[loopzero-sdk\] /, "")));
setDiagnosticsSink(undefined);
