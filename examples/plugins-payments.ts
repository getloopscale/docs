import { definePaymentWebhook, payments, supportsPix } from "loopzero-plugin-payments";
import { AbacatePayProvider, type FetchLike } from "loopzero-plugin-payments/abacatepay";

// A stand-in for the AbacatePay API, so this runs without an account.
// It answers the three calls this example makes, in AbacatePay's { data, error } envelope.
const fakeAbacatePay: FetchLike = async (url, init) => {
  const path = new URL(url).pathname;
  const reply = (data: unknown) => Response.json({ data, error: null, success: true });
  if (path === "/v2/checkouts/create") return reply({ id: "bill_123", url: "https://pay.example/bill_123", status: "PENDING" });
  if (path === "/v2/transparents/create") return reply({ id: "pix_char_456", brCode: "00020101021226...", brCodeBase64: "iVBORw0KGgo..." });
  if (path === "/v2/checkouts/get") return reply({ id: "bill_123", status: "PAID", amount: 4990 });
  return Response.json({ data: null, error: `no route ${init?.method} ${path}` }, { status: 404 });
};

const plugin = payments({
  providers: {
    abacatepay: AbacatePayProvider({
      apiKey: "abc_dev_key",
      webhookSecret: "my-webhook-secret",
      methods: ["PIX"],
      fetchImpl: fakeAbacatePay,
    }),
  },
});

// 1. Open a hosted checkout and send the customer to its URL.
const gateway = plugin.provider("abacatepay");
const checkout = await gateway.createCheckout({
  items: [{ ref: "prod_coffee", quantity: 1 }],
  successUrl: "https://shop.example/thanks",
});
console.log("checkout:", checkout.id, checkout.uiMode === "hosted" ? checkout.url : checkout.clientSecret);

// 2. PIX is a capability: only a provider that has it passes the guard.
if (supportsPix(gateway)) {
  const pix = await gateway.createPixCharge({ amountInCents: 4990, description: "Coffee" });
  console.log("pix charge:", pix.id, "brCode starts", pix.brCode.slice(0, 8));
}

// 3. Handle the webhook that says the checkout was paid.
let fulfilled = 0;
plugin.registry.register(
  definePaymentWebhook("checkout.completed", async (event) => {
    fulfilled += 1;
    console.log(`  handler: ${event.type} (${event.providerEventType}) id=${event.id}`);
  }),
);

const body = JSON.stringify({ id: "log_789", event: "checkout.completed", data: { id: "bill_123" } });
const deliver = (secret: string) =>
  plugin.handleWebhook("abacatepay", {
    rawBody: body,
    headers: { "content-type": "application/json", "x-webhook-secret": secret },
  });

console.log("first delivery:", JSON.stringify(await deliver("my-webhook-secret")));
console.log("same event again:", JSON.stringify(await deliver("my-webhook-secret")));
console.log("wrong secret:", JSON.stringify(await deliver("guess")));
console.log("handler ran", fulfilled, "time(s)");

// 4. Ask the gateway directly, for when a webhook never arrives.
const status = await gateway.retrieveCheckout("bill_123");
console.log("status:", status.status, status.amountInCents, status.currency);
