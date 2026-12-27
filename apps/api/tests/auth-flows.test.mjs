import assert from "node:assert/strict";
import test from "node:test";

process.env.AUTH_RATE_LIMIT_MAX = "50";
process.env.PORT = "3098";

const base = "http://localhost:3098";

test("Stage 2 auth flows: forgot/reset password, email verify, team invite & last-admin guard", async () => {
  const capturedEmails = [];
  const origLog = console.log;
  console.log = (...args) => {
    const line = args.join(" ");
    if (line.includes("[btl-email dev-console]")) {
      capturedEmails.push(line);
    } else {
      origLog(...args);
    }
  };

  try {
    await import("../dist/index.js");

    // Non-existent email returns 200 (no enumeration)
    const missingForgot = await fetch(`${base}/api/v1/auth/forgot-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "nobody@nowhere.test" }),
    });
    assert.equal(missingForgot.status, 200);

    // Register owner (triggers verification email)
    const ownerEmail = `owner-${Date.now()}@btl.test`;
    const reg = await fetch(`${base}/api/v1/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Owner User",
        email: ownerEmail,
        password: "OldPassword@123",
        organizationName: "Stage2 Org",
      }),
    });
    assert.equal(reg.status, 201);
    const ownerJar = reg.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

    await new Promise((r) => setTimeout(r, 50));
    const verifyMsg = capturedEmails.find((m) => m.includes("verify-email?token="));
    assert.ok(verifyMsg, "expected verification email log");
    const verifyToken = decodeURIComponent(verifyMsg.match(/token=([^\s]+)/)[1]);

    // Verify email
    const verRes = await fetch(`${base}/api/v1/auth/verify-email`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: verifyToken }),
    });
    assert.equal(verRes.status, 200);
    const meVerified = await (await fetch(`${base}/api/v1/auth/me`, { headers: { cookie: ownerJar } })).json();
    assert.ok(meVerified.user.emailVerifiedAt);

    // Invite a MEMBER
    const inviteEmail = `member-${Date.now()}@btl.test`;
    const invRes = await fetch(`${base}/api/v1/team/invitations`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: ownerJar },
      body: JSON.stringify({ email: inviteEmail, role: "MEMBER" }),
    });
    assert.equal(invRes.status, 201);
    const invMsg = capturedEmails.find((m) => m.includes("accept-invite?token="));
    assert.ok(invMsg, "expected invite email log");
    const invToken = decodeURIComponent(invMsg.match(/token=([^\s]+)/)[1]);

    // Accept invite
    const accRes = await fetch(`${base}/api/v1/team/invitations/accept`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: invToken, name: "New Member", password: "MemberPass@123" }),
    });
    assert.equal(accRes.status, 200);
    const memberJar = accRes.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

    // MEMBER cannot invite others (403 RBAC)
    const memberInvite = await fetch(`${base}/api/v1/team/invitations`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: memberJar },
      body: JSON.stringify({ email: "x@btl.test", role: "VIEWER" }),
    });
    assert.equal(memberInvite.status, 403);

    // Cannot remove the last admin (409)
    const ownerId = meVerified.user.id;
    const removeLastAdmin = await fetch(`${base}/api/v1/team/members/${ownerId}`, {
      method: "DELETE",
      headers: { cookie: ownerJar },
    });
    assert.equal(removeLastAdmin.status, 409);

    // Forgot + Reset password revokes existing refresh token
    const forgotRes = await fetch(`${base}/api/v1/auth/forgot-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: ownerEmail }),
    });
    assert.equal(forgotRes.status, 200);
    const resetMsg = capturedEmails.find((m) => m.includes("reset-password?token="));
    assert.ok(resetMsg, "expected reset email log");
    const resetToken = decodeURIComponent(resetMsg.match(/token=([^\s]+)/)[1]);

    const resetRes = await fetch(`${base}/api/v1/auth/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: resetToken, password: "NewPassword@456" }),
    });
    assert.equal(resetRes.status, 200);

    // Old refresh token is revoked (401)
    const oldRefresh = await fetch(`${base}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { cookie: ownerJar },
    });
    assert.equal(oldRefresh.status, 401);

    // Login with new password succeeds
    const relogin = await fetch(`${base}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: ownerEmail, password: "NewPassword@456" }),
    });
    assert.equal(relogin.status, 200);
  } finally {
    console.log = origLog;
  }

  setTimeout(() => process.exit(0), 50);
});
