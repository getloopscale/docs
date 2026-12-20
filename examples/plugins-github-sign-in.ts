import { randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { github, type GitHubProfile } from "loopzero-auth-github";
import { createSessionManager } from "loopzero/server/auth";
import { Auth } from "loopzero-sdk/server/auth";

// A stand-in for github.com: it approves every sign-in as the user "octo".
const fakeGitHub = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/login/oauth/authorize") {
    // GitHub sends the browser back to redirect_uri with a code and the same state.
    const back = new URL(url.searchParams.get("redirect_uri")!);
    back.searchParams.set("code", "code-123");
    back.searchParams.set("state", url.searchParams.get("state")!);
    res.writeHead(302, { location: back.href }).end();
  } else if (url.pathname === "/login/oauth/access_token") {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ access_token: "gho_example" }));
  } else if (url.pathname === "/user") {
    res.writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify({ id: 583231, login: "octo", name: "Octo Cat", email: null }));
  } else if (url.pathname === "/user/emails") {
    res.writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify([{ email: "octo@example.com", primary: true, verified: true }]));
  } else res.writeHead(404).end();
});
await new Promise<void>((resolve) => fakeGitHub.listen(0, resolve));
const gh = `http://localhost:${(fakeGitHub.address() as AddressInfo).port}`;

// Two secrets. In production both come from the environment and stay the same across restarts.
// The OAuth one encrypts the short-lived transaction cookie; Auth.create reads it when it is called.
process.env.LOOPZERO_OAUTH_TX_SECRET ??= randomBytes(32).toString("base64url");
type Session = { userId: string; login: string; email: string | null };
const sessions = createSessionManager<Session>({ secret: randomBytes(32).toString("base64url") });

const app = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  try {
    if (path === "/login") {
      // A Web Response: copy its status and headers onto the Node response.
      const redirect = await auth.startSignIn("github", req, { returnTo: "/dashboard" });
      res.writeHead(redirect.status, { location: redirect.headers.get("location")!, "set-cookie": redirect.headers.getSetCookie() }).end();
    } else if (path === "/callback") {
      const { session, returnTo } = await auth.finishSignIn("github", req, res);
      res.writeHead(302, { location: returnTo ?? "/" }).end(`signed in as ${session.login}`);
    } else if (path === "/logout") {
      // signOut writes a Set-Cookie that deletes the session cookie.
      await auth.signOut(res);
      res.writeHead(302, { location: "/" }).end();
    } else if (path === "/me") {
      const session = await auth.getSession(req);
      res.writeHead(session ? 200 : 401).end(JSON.stringify(session));
    } else res.writeHead(404).end();
  } catch (err) {
    res.writeHead(400).end(`${(err as Error).name}: ${(err as Error).message}`);
  }
});
await new Promise<void>((resolve) => app.listen(0, resolve));
const base = `http://localhost:${(app.address() as AddressInfo).port}`;

const provider = github({
  clientId: "Iv1.example",
  clientSecret: "example-secret",
  redirectUri: `${base}/callback`,
  // Point the provider at the stand-in. For GitHub Enterprise Server you set the same four options.
  authorizationEndpoint: `${gh}/login/oauth/authorize`,
  tokenEndpoint: `${gh}/login/oauth/access_token`,
  userinfoEndpoint: `${gh}/user`,
  userEmailsEndpoint: `${gh}/user/emails`,
});

const auth = Auth.create<Session>({
  session: sessions,
  providers: [provider],
  onSignIn: async ({ profile }) => {
    const { id, login, email } = profile as GitHubProfile;
    return { userId: String(id), login, email: email ?? null };
  },
});

// Play the browser: follow redirects by hand and keep the cookies.
const jar = new Map<string, string>();
async function visit(url: string) {
  const res = await fetch(url, { redirect: "manual", headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } });
  for (const line of res.headers.getSetCookie()) {
    const [pair] = line.split(";");
    const [name, value] = [pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1)];
    if (value) jar.set(name, value); else jar.delete(name);
  }
  return res;
}

const start = await visit(`${base}/login`);
const authorizeUrl = new URL(start.headers.get("location")!);
console.log("1. /login ->", start.status, authorizeUrl.pathname);
console.log("   scope:", authorizeUrl.searchParams.get("scope"));
console.log("   code_challenge_method:", authorizeUrl.searchParams.get("code_challenge_method"));
console.log("   cookies:", [...jar.keys()].join(", "));

const consent = await visit(authorizeUrl.href);
const callbackUrl = consent.headers.get("location")!;
console.log("2. GitHub ->", consent.status, new URL(callbackUrl).pathname);

const done = await visit(callbackUrl);
console.log("3. /callback ->", done.status, done.headers.get("location"));
console.log("   cookies:", [...jar.keys()].join(", "));

const me = await visit(`${base}/me`);
console.log("4. /me ->", me.status, await me.text());

// The same callback again: the transaction cookie is gone, so it fails.
const replay = await visit(callbackUrl);
console.log("5. replayed /callback ->", replay.status, await replay.text());

const out = await visit(`${base}/logout`);
console.log("6. /logout ->", out.status, "| cookies left:", jar.size);
const after = await visit(`${base}/me`);
console.log("7. /me ->", after.status, await after.text());

app.close();
fakeGitHub.close();
