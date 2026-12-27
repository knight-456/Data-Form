import crypto from "node:crypto";

export interface R2PresignConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}

export function getR2Config(): R2PresignConfig | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET?.trim();
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    return null;
  }
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function signPresignedUrl(input: {
  method: "PUT" | "GET" | "DELETE";
  objectKey: string;
  contentType?: string;
  expiresInSeconds?: number;
  config: R2PresignConfig;
}) {
  const expiresIn = Math.min(3600, Math.max(60, input.expiresInSeconds ?? 600));
  const region = "auto";
  const service = "s3";
  const host = `${input.config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeRfc3986(input.config.bucket)}/${input.objectKey
    .split("/")
    .map(encodeRfc3986)
    .join("/")}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const signedHeaders = input.contentType ? "content-type;host" : "host";
  const queryEntries: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${input.config.accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expiresIn)],
    ["X-Amz-SignedHeaders", signedHeaders],
  ];
  queryEntries.sort(([a], [b]) => a.localeCompare(b));
  const canonicalQuery = queryEntries
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalHeaders = input.contentType
    ? `content-type:${input.contentType}\nhost:${host}\n`
    : `host:${host}\n`;
  const canonicalRequest = [
    input.method,
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${input.config.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  return {
    url: `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`,
    expiresInSeconds: expiresIn,
  };
}

/**
 * Generates an AWS SigV4 presigned PUT URL for Cloudflare R2 (zero SDK dependency).
 * Every object key is tenant-isolated under `org/<orgId>/<uuid>-<sanitizedFilename>`.
 */
export function createPresignedPutUrl(input: {
  orgId: string;
  filename: string;
  contentType: string;
  expiresInSeconds?: number;
  config: R2PresignConfig;
}) {
  const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const objectKey = `org/${input.orgId}/${crypto.randomUUID()}-${safeName}`;
  const signed = signPresignedUrl({
    method: "PUT",
    objectKey,
    contentType: input.contentType,
    expiresInSeconds: input.expiresInSeconds,
    config: input.config,
  });

  return {
    objectKey,
    uploadUrl: signed.url,
    expiresInSeconds: signed.expiresInSeconds,
    method: "PUT" as const,
    headers: { "Content-Type": input.contentType },
  };
}

export function createPresignedGetUrl(input: {
  objectKey: string;
  expiresInSeconds?: number;
  config: R2PresignConfig;
}) {
  const signed = signPresignedUrl({
    method: "GET",
    objectKey: input.objectKey,
    expiresInSeconds: input.expiresInSeconds,
    config: input.config,
  });
  return { downloadUrl: signed.url, expiresInSeconds: signed.expiresInSeconds };
}

export async function deleteR2Object(objectKey: string, config: R2PresignConfig): Promise<void> {
  const signed = signPresignedUrl({
    method: "DELETE",
    objectKey,
    expiresInSeconds: 120,
    config,
  });
  await fetch(signed.url, { method: "DELETE" });
}
