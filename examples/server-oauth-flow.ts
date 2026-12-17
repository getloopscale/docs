import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import {
  Auth,
  AuthCallbackError,
  AuthProviderNotFoundError,
  type AuthProvider,
  type SessionManager,
} from "loopzero-sdk/server/auth";

interface AppSession {
  userId: string;
}

// A session store in memory: the cookie holds a random id, the Map holds the data.
const sessions = new Map<string, AppSession>();
const cookieSecret = randomBytes(32).toString("hex");

function readCookie(req: IncomingMessage, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
  return undefined;
}

function appendCookie(res: ServerResponse, line: string): void {
  const existing = res.getHeader("Set-Cookie");
  const lines = Array.isArray(existing) ? existing : typeof existing === "string" ? [existing] : [];
  res.setHeader("Set-Cookie", [...lines, line]);
}

const sessionManager: SessionManager<AppSession> = {
  async getSession(req) {
    const id = readCookie(req, "sid");
    return id === undefined ? null : (sessions.get(id) ?? null);
  },
  async createSession(res, data) {
    const id = randomUUID();
    sessions.set(id, data);
    appendCookie(res, `sid=${id}; HttpOnly; SameSite=Lax; Path=/`);
  },
  destroySession(res) {
    appendCookie(res, "sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  },
  async rotateSession(req) {
    // Drop the old session id so a fixed id from before sign-in stops working.
    const id = readCookie(req, "sid");
    if (id !== undefined) sessions.delete(id);
    return null;
  },
  getCookieSecret: () => cookieSecret,
};

// A stand-in identity provider, served by the same app under /fake-idp.
let origin = "";
const demo: AuthProvider<{ id: string; login: string }, "demo"> = {
  name: "demo",
  createAuthorizationURL(tx) {
    const url = new URL("/fake-idp/authorize", origin);
    url.searchParams.set("state", tx.state);
    return url;
  },
  async handleCallback(req) {
    const code = new URL(req.url ?? "/", origin).searchParams.get("code");
    if (code !== "good-code") throw new AuthCallbackError("oauth_token_exchange_failed", "bad code");
    return { providerName: "demo", profile: { id: "42", login: "ada" } };
  },
};

const auth = Auth.create<AppSession>({
  session: sessionManager,
  providers: [demo],
  onSignIn: async ({ profile, provider }) => ({
    userId: `${provider}:${(profile as { id: string }).id}`,
  }),
});

async function send(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status;
  for (const [key, value] of response.headers) if (key !== "set-cookie") res.setHeader(key, value);
  for (const line of response.headers.getSetCookie()) appendCookie(res, line);
  res.end(await response.text());
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", origin);
  try {
    if (url.pathname === "/fake-idp/authorize") {
      const back = new URL("/auth/demo/callback", origin);
      back.searchParams.set("state", url.searchParams.get("state") ?? "");
      back.searchParams.set("code", "good-code");
      res.writeHead(302, { Location: back.href }).end();
    } else if (url.pathname === "/auth/demo/callback") {
      const { session, returnTo } = await auth.finishSignIn("demo", req, res);
      res.writeHead(302, { Location: returnTo ?? "/" }).end(`signed in ${session.userId}`);
    } else if (url.pathname.startsWith("/auth/") && req.method === "GET") {
      const provider = url.pathname.slice("/auth/".length);
      const returnTo = url.searchParams.get("returnTo") ?? undefined;
      await send(res, await auth.startSignIn(provider, req, { returnTo }));
    } else if (url.pathname === "/auth/signout" && req.method === "POST") {
      await auth.signOut(res);
      res.writeHead(204).end();
    } else if (url.pathname === "/me") {
      const session = await auth.getSession(req);
      res.writeHead(session ? 200 : 401, { "Content-Type": "application/json" });
      res.end(JSON.stringify(session ?? { error: "not signed in" }));
    } else {
      res.writeHead(404).end();
    }
  } catch (error) {
    const status = error instanceof AuthProviderNotFoundError ? 404 : 400;
    const code = (error as { code?: string }).code;
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: (error as Error).name, code }));
  }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

// A tiny browser: follows nothing on its own and keeps the cookies it is given.
const jar = new Map<string, string>();
async function browse(path: string, method = "GET"): Promise<Response> {
  const cookie = [...jar].map(([key, value]) => `${key}=${value}`).join("; ");
  const response = await fetch(new URL(path, origin), { method, redirect: "manual", headers: { cookie } });
  for (const line of response.headers.getSetCookie()) {
    const [pair, ...attributes] = line.split(";");
    const [key, ...value] = pair.split("=");
    if (attributes.some((a) => a.trim() === "Max-Age=0")) jar.delete(key);
    else jar.set(key, value.join("="));
  }
  return response;
}
const pathOf = (response: Response) => new URL(response.headers.get("location") ?? "/", origin).pathname;

let response = await browse("/me");
console.log("before sign-in:      /me ->", response.status);

response = await browse("/auth/demo?returnTo=/dashboard");
console.log("start sign-in:      ", response.status, "->", pathOf(response));
console.log("cookies now:        ", [...jar.keys()].join(", "));

response = await browse(response.headers.get("location") ?? "/");
const callback = response.headers.get("location") ?? "/";
response = await browse(callback);
console.log("callback:           ", response.status, "->", response.headers.get("location"));
console.log("cookies now:        ", [...jar.keys()].join(", "));

response = await browse("/me");
console.log("after sign-in:       /me ->", response.status, await response.text());

const replay = await browse(callback);
console.log("callback replayed:  ", replay.status, await replay.text());

await browse("/auth/demo");
const forged = await browse("/auth/demo/callback?state=forged&code=good-code");
console.log("forged state:       ", forged.status, await forged.text());

const declined = await browse("/auth/demo/callback?error=access_denied");
console.log("user declined:      ", declined.status, await declined.text());

const unknown = await browse("/auth/gitlab");
console.log("unknown provider:   ", unknown.status, await unknown.text());

await browse("/auth/signout", "POST");
response = await browse("/me");
console.log("after sign-out:      /me ->", response.status);

server.close();
