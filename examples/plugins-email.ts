import { createMemoryStore, magicLink } from "loopzero-auth-magic-link";
import {
  EmailSendError,
  ResendProvider,
  defineEmailTemplate,
  sendMagicLink,
  type ResendClientLike,
} from "loopzero-plugin-email";

// A stand-in for `new Resend(key)`: it records what the provider hands to `emails.send`
// and answers like Resend does. Nothing leaves the machine.
const sent: Array<{ payload: unknown; options: unknown }> = [];
const client: ResendClientLike = {
  emails: {
    async send(payload, options) {
      sent.push({ payload, options });
      if (payload.to === "bounce@example.com") {
        return { data: null, error: { name: "validation_error", message: "The to address is invalid" } };
      }
      return { data: { id: `re_${sent.length}` }, error: null };
    },
  },
};
const email = ResendProvider({ client });

// 1. A typed template, rendered and sent.
const welcome = defineEmailTemplate("welcome", async (props: { name: string }) => ({
  subject: `Welcome, ${props.name}`,
  html: `<h1>Hello ${props.name}</h1>`,
  text: `Hello ${props.name}`,
}));
const rendered = await welcome.render({ name: "Ada" });
const result = await email.send({
  from: "Acme <noreply@acme.test>",
  to: ["ada@example.com"],
  ...rendered,
  idempotencyKey: "welcome:ada",
});
console.log("1. send() returned:", JSON.stringify({ id: result.id, provider: result.provider }));
console.log("   payload keys:", Object.keys(sent[0].payload as object).join(", "));
console.log("   request options:", JSON.stringify(sent[0].options));

// 2. A failed send becomes EmailSendError.
try {
  await email.send({ from: "Acme <noreply@acme.test>", to: "bounce@example.com", subject: "Hi", html: "<p>Hi</p>" });
} catch (err) {
  if (!(err instanceof EmailSendError)) throw err;
  console.log(`2. ${err.name} (provider ${err.provider}): ${err.message}`);
}

// 3. sendMagicLink as the sendEmail of a magic-link provider.
const provider = magicLink({
  store: createMemoryStore(),
  callbackBaseUrl: "https://app.acme.test",
  sendEmail: sendMagicLink(email, { from: "Acme <noreply@acme.test>", appName: "Acme" }),
});
const request = new Request("https://app.acme.test/api/auth/magic-link/start", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "Grace@Example.com" }),
});
const redirect = await provider.startSignIn(request);
const mail = sent.at(-1)!;
const payload = mail.payload as { to: string; subject: string; text: string };
const token = /token=([\w-]+)/.exec(payload.text)![1];
console.log("3. redirect to:", redirect.href);
console.log("   to:", payload.to, "| subject:", payload.subject);
console.log("   text body:");
console.log(
  payload.text
    .replace(token, "<token>")
    .split("\n")
    .map((line) => (line ? `     ${line}` : ""))
    .join("\n"),
);
const key = (mail.options as { idempotencyKey: string }).idempotencyKey;
console.log("   idempotency key is magic_link:<token>:", key === `magic_link:${token}`);
