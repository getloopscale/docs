import { randomBytes } from "node:crypto";
import { createMemoryStore, magicLink, MagicLinkAuthError } from "loopzero-auth-magic-link";
import { createSessionManagerWeb } from "loopzero/server/auth";

// The "mailbox": sendEmail is yours to write. Here it keeps the last message instead of sending it.
const outbox: { to: string; magicLinkUrl: string; expiresAt: Date }[] = [];

const provider = magicLink({
  store: createMemoryStore(), // one process only, lost on restart
  callbackBaseUrl: "https://app.example.com",
  sendEmail: async ({ to, magicLinkUrl, expiresAt }) => {
    outbox.push({ to, magicLinkUrl, expiresAt });
  },
});

type Session = { email: string };
const sessions = createSessionManagerWeb<Session>({ secret: randomBytes(32).toString("base64url") });

// 1. The sign-in form posts the address. startSignIn validates it, stores the token and calls sendEmail.
const form = new Request("https://app.example.com/api/auth/magic-link/start", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: "email=Ada%40Example.com",
});
const checkEmail = await provider.startSignIn(form);
console.log("1. redirect to:", checkEmail.href);

const mail = outbox[0];
const link = new URL(mail.magicLinkUrl);
console.log("2. email to:", mail.to);
console.log("   link:", `${link.origin}${link.pathname}?token=<${link.searchParams.get("token")!.length} characters>`);
console.log("   valid for:", Math.round((mail.expiresAt.getTime() - Date.now()) / 60_000), "minutes");

// 2. The user clicks the link. handleCallback consumes the token; the session is yours to create.
// A magic link has no OAuth transaction, so the second argument is never read.
const noTransaction = { state: "", createdAt: 0, expiresAt: 0 };
const { profile } = await provider.handleCallback(new Request(mail.magicLinkUrl), noTransaction);
const headers = new Headers({ location: "/" });
await sessions.createSession(headers, { email: profile.email });
console.log("3. signed in:", profile.email, "| verifiedAt is a Date:", profile.verifiedAt instanceof Date);
console.log("   set-cookie:", headers.getSetCookie()[0].split("=")[0]);

// 3. The same link a second time: the token was spent.
try {
  await provider.handleCallback(new Request(mail.magicLinkUrl), noTransaction);
} catch (err) {
  if (!(err instanceof MagicLinkAuthError)) throw err;
  console.log("4. second click:", err.code, "|", err.message);
}

// 4. An address that is not one never costs a token or an email.
try {
  await provider.startSignIn(new Request("https://app.example.com/start?email=ada"));
} catch (err) {
  if (!(err instanceof MagicLinkAuthError)) throw err;
  console.log("5. bad address:", err.code, "|", err.message, "| emails sent:", outbox.length);
}
