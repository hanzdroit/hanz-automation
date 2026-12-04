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
