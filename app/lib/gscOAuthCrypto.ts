import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export function gscEncryptionKey(): Buffer {
  const raw = process.env.GSC_OAUTH_ENCRYPTION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw new Error("GSC encryption key missing");
  return Buffer.from(raw, "hex");
}
export function encryptGsc(value: string, purpose: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", gscEncryptionKey(), iv);
  cipher.setAAD(Buffer.from(purpose));
  const data = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map(v => v.toString("base64url")).join(".");
}
export function decryptGsc(value: string, purpose: string): string {
  const parts = value.split(".");
  if (parts.length !== 3) throw new Error("Invalid GSC ciphertext");
  const [iv, tag, data] = parts.map(v => Buffer.from(v, "base64url"));
  const cipher = createDecipheriv("aes-256-gcm", gscEncryptionKey(), iv);
  cipher.setAAD(Buffer.from(purpose));
  cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(data), cipher.final()]).toString("utf8");
}
