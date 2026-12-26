import crypto from "node:crypto";

export type JwtTokenType = "access" | "refresh";

export interface JwtClaims {
  sub: string;
  email: string;
  name: string;
  orgId: string;
  orgSlug: string;
  role: string;
  type: JwtTokenType;
  jti: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${padding}`, "base64").toString("utf8");
}

function hmacSha256(data: string, secret: string): string {
  return base64UrlEncode(
    crypto.createHmac("sha256", secret).update(data).digest()
  );
}

export function signJwt(
  payload: Omit<JwtClaims, "iat" | "exp" | "jti">,
  secret: string,
  ttlSeconds: number
): string {
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET must be at least 16 characters long");
  }
  const now = Math.floor(Date.now() / 1000);
  const fullClaims: JwtClaims = {
    ...payload,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullClaims));
  const unsigned = `${header}.${body}`;
  const sig = hmacSha256(unsigned, secret);
  return `${unsigned}.${sig}`;
}

export function verifyJwt(
  token: string,
  secret: string,
  expectedType?: JwtTokenType
): JwtClaims | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, bodyB64, sigB64] = parts;
  if (!headerB64 || !bodyB64 || !sigB64) return null;

  try {
    const header = JSON.parse(base64UrlDecode(headerB64)) as { alg?: string; typ?: string };
    if (header.alg !== "HS256" || header.typ !== "JWT") return null;

    const expectedSig = hmacSha256(`${headerB64}.${bodyB64}`, secret);
    const actualBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (actualBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;

    const claims = JSON.parse(base64UrlDecode(bodyB64)) as JwtClaims;
    const now = Math.floor(Date.now() / 1000);
    if (!claims.sub || !claims.exp || claims.exp <= now) return null;
    if (expectedType && claims.type !== expectedType) return null;
    return claims;
  } catch {
    return null;
  }
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
