import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAuthCookieOptions,
  clearAuthCookieOptions,
  hashPassword,
  hashRefreshToken,
  hasPermission,
  signJwt,
  verifyJwt,
  verifyPassword,
} from "../dist/index.js";

const TEST_SECRET = "btl-unit-test-secret-key-minimum-32-chars";

test("scrypt hashPassword & verifyPassword validate matching and reject wrong/corrupt hashes", () => {
  const hash = hashPassword("StrongPass@2026");
  assert.ok(hash.startsWith("scrypt:"));
  assert.equal(verifyPassword("StrongPass@2026", hash), true);
  assert.equal(verifyPassword("WrongPass@2026", hash), false);
  assert.equal(verifyPassword("StrongPass@2026", "invalid-format"), false);
  assert.equal(verifyPassword("StrongPass@2026", "scrypt:bad:hex"), false);
});

test("HS256 JWT signJwt & verifyJwt validate claims, reject tampering, wrong type, and expiry", () => {
  const token = signJwt(
    {
      sub: "usr-1",
      email: "jashwant@beyondthelimits.dev",
      name: "Jashwant Rana",
      orgId: "org-btl",
      orgSlug: "btl",
      role: "ADMIN",
      type: "access",
    },
    TEST_SECRET,
    60
  );

  const claims = verifyJwt(token, TEST_SECRET, "access");
  assert.ok(claims);
  assert.equal(claims.sub, "usr-1");
  assert.equal(claims.orgId, "org-btl");
  assert.equal(verifyJwt(token, TEST_SECRET, "refresh"), null);

  const parts = token.split(".");
  parts[2] = parts[2].slice(0, -1) + (parts[2].endsWith("a") ? "b" : "a");
  assert.equal(verifyJwt(parts.join("."), TEST_SECRET, "access"), null);
  assert.equal(verifyJwt(token, "different-secret-key-at-least-32-chars", "access"), null);

  const expired = signJwt(
    {
      sub: "usr-1",
      email: "a@b.com",
      name: "A",
      orgId: "org-1",
      orgSlug: "o",
      role: "ADMIN",
      type: "access",
    },
    TEST_SECRET,
    -5
  );
  assert.equal(verifyJwt(expired, TEST_SECRET, "access"), null);
});

test("hashRefreshToken produces deterministic SHA-256 hex digest", () => {
  const a = hashRefreshToken("token-123");
  const b = hashRefreshToken("token-123");
  const c = hashRefreshToken("token-456");
  assert.equal(a.length, 64);
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test("cookie builders enforce HttpOnly and SameSite=Lax", () => {
  const prod = buildAuthCookieOptions(true, 60);
  assert.equal(prod.httpOnly, true);
  assert.equal(prod.secure, true);
  assert.equal(prod.sameSite, "lax");
  assert.equal(prod.maxAge, 60_000);

  const cleared = clearAuthCookieOptions(false);
  assert.equal(cleared.httpOnly, true);
  assert.equal(cleared.secure, false);
  assert.equal(cleared.maxAge, 0);
});

test("RBAC matrix enforces expected role boundaries", () => {
  assert.equal(hasPermission("ADMIN", "developers:manage"), true);
  assert.equal(hasPermission("DEVELOPER", "workspace:delete"), true);
  assert.equal(hasPermission("MEMBER", "workspace:write"), true);
  assert.equal(hasPermission("MEMBER", "developers:manage"), false);
  assert.equal(hasPermission("MEMBER", "workspace:delete"), false);
  assert.equal(hasPermission("VIEWER", "workspace:read"), true);
  assert.equal(hasPermission("VIEWER", "workspace:write"), false);
  assert.equal(hasPermission("UNKNOWN", "workspace:read"), false);
  assert.equal(hasPermission(undefined, "workspace:read"), false);
});
