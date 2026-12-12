import assert from "node:assert/strict";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000").origin;
const options = { redirect: "error", signal: AbortSignal.timeout(15_000) };
const req = (path, init) => fetch(new URL(path, origin), { ...options, ...init });
const post = {
  method: "POST",
  headers: { "content-type": "application/json", origin },
  body: JSON.stringify({ json: {} }),
};

const health = await req("/api/health");
assert.equal(health.status, 200, "health status");
assert.match(health.headers.get("content-type") ?? "", /application\/json/);
assert.deepEqual(await health.json(), { status: "ok" });
console.log("200 JSON /api/health");

const login = await req("/admin/login", { headers: { accept: "text/html" } });
assert.equal(login.status, 200, "SPA status");
assert.match(login.headers.get("content-type") ?? "", /text\/html/);
assert.match(await login.text(), /<div\b[^>]*\bid=["']root["']/);
console.log("200 SPA /admin/login");

const missing = await req("/api/__deployment_smoke_missing", { headers: { accept: "text/html" } });
assert.equal(missing.status, 404, "unknown API must not fall through to the SPA");
assert.doesNotMatch(await missing.text(), /<div\b[^>]*\bid=["']root["']/);
console.log("404 non-SPA /api/__deployment_smoke_missing");

const db = await req("/api/rpc/settings/public", post);
assert.equal(db.status, 200, "database-backed public settings");
assert.match(db.headers.get("content-type") ?? "", /application\/json/);
assert.ok(Object.hasOwn(await db.json(), "json"), "expected RPC response envelope");
console.log("200 DB-backed /api/rpc/settings/public");

const session = await req("/api/auth/get-session");
assert.equal(session.status, 200, "signed-out auth status");
assert.equal(await session.json(), null);
const protectedRpc = await req("/api/rpc/restaurants/current", post);
assert.equal(protectedRpc.status, 401, "signed-out protected RPC");
console.log("200 signed-out auth session; 401 protected RPC");
