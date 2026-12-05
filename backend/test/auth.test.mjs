import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, validateNewPassword } from "../dist/auth/password.js";
import { createSessionToken, digestSessionToken, buildSessionCookie, buildExpiredSessionCookie } from "../dist/auth/session.js";
import { hasPermission } from "../dist/auth/roles.js";

test("passwords are salted, stored as scrypt hashes, and verify correctly", async () => {
  const password = "correct-horse-battery-staple";
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("wrong-password-value", first), false);
  assert.equal(await verifyPassword(password, "invalid"), false);
});

test("new passwords must meet the minimum length and byte limit", () => {
  assert.throws(() => validateNewPassword("short"));
  assert.throws(() => validateNewPassword("x".repeat(1025)));
  assert.doesNotThrow(() => validateNewPassword("long-enough-password"));
});

test("session tokens are random and only their digest should be persisted", () => {
  const first = createSessionToken();
  const second = createSessionToken();
  assert.notEqual(first, second);
  assert.equal(digestSessionToken(first).length, 64);
  assert.notEqual(digestSessionToken(first), first);
});

test("session cookies are HttpOnly and SameSite=Lax", () => {
  const cookie = buildSessionCookie("opaque-token", 3600, true);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /Max-Age=3600/);
  assert.match(buildExpiredSessionCookie(false), /Max-Age=0/);
});

test("roles follow least-privilege permissions", () => {
  assert.equal(hasPermission("administrator", "users:manage"), true);
  assert.equal(hasPermission("operator", "users:manage"), false);
  assert.equal(hasPermission("viewer", "runs:create"), false);
  assert.equal(hasPermission("viewer", "runs:read"), true);
});


import { createServer } from "node:http";
import { once } from "node:events";
import { AuthService } from "../dist/auth/service.js";
import { createAppServer } from "../dist/app.js";

class MemoryAuthRepository {
  users = [];
  sessions = [];
  async findUserByUsername(name) { return this.users.find(u => u.username === name) ?? null; }
  async findUserById(id) { return this.users.find(u => u.id === id) ?? null; }
  async countUsers() { return this.users.length; }
  async createUser(user) { if (this.users.some(u => u.username === user.username)) throw new Error("username_exists"); this.users.push(user); }
  async createFirstAdministrator(user) { if (this.users.length) return false; this.users.push(user); return true; }
  async listUsers() { return this.users.map(({passwordHash,...u}) => u); }
  async updateUser(id, changes) { const u=this.users.find(x=>x.id===id); if(!u)return false; Object.assign(u, Object.fromEntries(Object.entries(changes).filter(([,v])=>v!==undefined).map(([k,v])=>[k,k==="passwordHash"?"passwordHash":k]))); return true; }
  async createSession(session) { this.sessions.push(session); }
  async findSessionByDigest(digest) { const s=this.sessions.find(x=>x.tokenDigest===digest&&x.expiresAt>Date.now()); if(!s)return null; const user=this.users.find(u=>u.id===s.userId); return user?{...s,user}:null; }
  async deleteSessionByDigest(digest) { this.sessions=this.sessions.filter(s=>s.tokenDigest!==digest); }
  async deleteSessionsForUser(id) { this.sessions=this.sessions.filter(s=>s.userId!==id); }
  async deleteExpiredSessions(now) { const before=this.sessions.length; this.sessions=this.sessions.filter(s=>s.expiresAt>now); return before-this.sessions.length; }
}

async function withAuthServer(run) {
  const repository=new MemoryAuthRepository();
  const auth=new AuthService(repository);
  await auth.bootstrapAdministrator("admin.user","correct-horse-battery-staple");
  const server=createAppServer({auth,repository,bootstrapToken:"test-bootstrap-token"});
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const address=server.address();
  try { await run(`http://127.0.0.1:${address.port}`,repository); }
  finally { server.close(); await once(server,"close"); }
}

test("workflow catalogue requires a valid authenticated session", async () => {
  await withAuthServer(async (base) => {
    const denied=await fetch(base+"/api/v1/workflows");
    assert.equal(denied.status,401);
    const login=await fetch(base+"/api/v1/auth/login",{method:"POST",headers:{origin:base,"content-type":"application/json"},body:JSON.stringify({username:"admin.user",password:"correct-horse-battery-staple"})});
    assert.equal(login.status,200);
    const cookie=login.headers.get("set-cookie").split(";")[0];
    const allowed=await fetch(base+"/api/v1/workflows",{headers:{cookie}});
    assert.equal(allowed.status,200);
    assert.equal((await allowed.json()).total,1);
  });
});

test("cookie-authenticated mutations reject missing or mismatched origins", async () => {
  await withAuthServer(async (base) => {
    const response=await fetch(base+"/api/v1/auth/logout",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
    assert.equal(response.status,403);
    const mismatch=await fetch(base+"/api/v1/auth/logout",{method:"POST",headers:{origin:"https://attacker.example"}});
    assert.equal(mismatch.status,403);
  });
});

test("bootstrap can only create one first administrator", async () => {
  await withAuthServer(async (base) => {
    const response=await fetch(base+"/api/v1/auth/bootstrap",{method:"POST",headers:{origin:base,"content-type":"application/json","x-bootstrap-token":"test-bootstrap-token"},body:JSON.stringify({username:"second.admin",password:"correct-horse-battery-staple"})});
    assert.equal(response.status,400);
    assert.equal((await response.json()).error,"bootstrap_already_completed");
  });
});
