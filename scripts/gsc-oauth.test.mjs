import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { encryptGsc, decryptGsc, gscEncryptionKey } from "../app/lib/gscOAuthCrypto.ts";

test("GSC credentials are authenticated, purpose-bound and randomly encrypted", () => {
  process.env.GSC_OAUTH_ENCRYPTION_KEY = "42".repeat(32);
  const a = encryptGsc("test-refresh-token", "gsc-refresh");
  assert.notEqual(a, encryptGsc("test-refresh-token", "gsc-refresh"));
  assert.equal(decryptGsc(a, "gsc-refresh"), "test-refresh-token");
  assert.throws(() => decryptGsc(a, "gsc-state"));
  const parts = a.split(".");
  parts[1] = Buffer.alloc(16).toString("base64url");
  assert.throws(() => decryptGsc(parts.join("."), "gsc-refresh"));
  process.env.GSC_OAUTH_ENCRYPTION_KEY = "wrong";
  assert.throws(gscEncryptionKey);
  delete process.env.GSC_OAUTH_ENCRYPTION_KEY;
});

test("GSC routes retain admin, CSRF, PKCE, session and property protections", () => {
  const read = path => readFileSync(new URL("../"+path, import.meta.url), "utf8");
  for (const action of ["connect", "disconnect"]) {
    const source = read(`app/api/seo/google/${action}/route.ts`);
    assert.match(source, /isGuideAdmin\(\)/);
    assert.match(source, /headers.get\("origin"\) !== SEO_ORIGIN/);
    assert.match(source, /export async function POST/);
  }
  const start = read("app/api/seo/google/connect/route.ts");
  assert.match(start, /code_challenge_method:"S256"/);
  assert.match(start, /httpOnly:true, secure:true, sameSite:"lax"/);
  const callback = read("app/api/seo/google/callback/route.ts");
  assert.match(callback, /pending.userId !== userId/);
  assert.match(callback, /pending.expires < Date.now\(\)/);
  assert.match(callback, /params.get\("state"\) !== pending.state/);
  assert.match(callback, /encodeURIComponent\(gscProperty\(\)\)/);
  assert.match(callback, /siteUnverifiedUser/);
  assert.ok(callback.indexOf("siteUnverifiedUser") < callback.indexOf("await saveGscConnection"));
  const library = read("app/lib/searchConsoleOAuth.ts");
  assert.match(library, /webmasters.readonly/);
  assert.match(library, /encryptGsc\(refreshToken, "gsc-refresh"\)/);
});
