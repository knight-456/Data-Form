import assert from "node:assert/strict";
import test from "node:test";
import { createPresignedPutUrl } from "../dist/modules/storage/storage.service.js";

test("createPresignedPutUrl isolates keys per organization and signs SigV4 PUT URL", () => {
  const result = createPresignedPutUrl({
    orgId: "org-alpha",
    filename: "my report (v2).pdf",
    contentType: "application/pdf",
    expiresInSeconds: 300,
    config: {
      accountId: "acct123",
      accessKeyId: "AKIAEXAMPLE",
      secretAccessKey: "secret-example-key",
      bucket: "btl-drive",
    },
  });

  assert.equal(result.method, "PUT");
  assert.equal(result.expiresInSeconds, 300);
  assert.ok(result.objectKey.startsWith("org/org-alpha/"));
  assert.ok(result.objectKey.endsWith("-my_report__v2_.pdf"));

  const url = new URL(result.uploadUrl);
  assert.equal(url.host, "acct123.r2.cloudflarestorage.com");
  assert.equal(url.searchParams.get("X-Amz-Algorithm"), "AWS4-HMAC-SHA256");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
  assert.ok(url.searchParams.get("X-Amz-Signature")?.length === 64);
});
