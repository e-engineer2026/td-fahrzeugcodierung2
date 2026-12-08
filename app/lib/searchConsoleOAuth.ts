import "server-only";
import { shopDatabase } from "./guideShopDb";
import { SEO_ORIGIN } from "./indexNowConfig";
import { decryptGsc, encryptGsc } from "./gscOAuthCrypto";

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const GSC_CALLBACK = SEO_ORIGIN + "/api/seo/google/callback";
export const GSC_COOKIE = "__Host-td-gsc-oauth";
export const gscProperty = () => process.env.GSC_SITE_URL ?? SEO_ORIGIN + "/";
export function gscOAuthReady() {
  return Boolean(process.env.GSC_OAUTH_CLIENT_ID && process.env.GSC_OAUTH_CLIENT_SECRET &&
    /^[a-f0-9]{64}$/i.test(process.env.GSC_OAUTH_ENCRYPTION_KEY ?? "") && process.env.DATABASE_URL);
}
async function database() {
  const sql = shopDatabase();
  await sql`CREATE TABLE IF NOT EXISTS td_seo_google_oauth (
    id text PRIMARY KEY CHECK (id = 'primary'),
    encrypted_refresh_token text NOT NULL,
    site_url text NOT NULL,
    connected_at timestamptz NOT NULL DEFAULT now()
  )`;
  return sql;
}
export async function gscOAuthConnected() {
  if (!gscOAuthReady()) return false;
  const sql = await database();
  const rows = await sql`SELECT site_url FROM td_seo_google_oauth WHERE id='primary'`;
  return rows[0]?.site_url === gscProperty();
}
export async function gscTokenRequest(params: Record<string, string>) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, client_id: process.env.GSC_OAUTH_CLIENT_ID!, client_secret: process.env.GSC_OAUTH_CLIENT_SECRET! }),
  });
  if (!response.ok) throw new Error("Google authorization failed");
  return response.json() as Promise<{access_token?: string; refresh_token?: string; scope?: string}>;
}
export async function saveGscConnection(refreshToken: string) {
  const sql = await database();
  const encrypted = encryptGsc(refreshToken, "gsc-refresh");
  await sql`INSERT INTO td_seo_google_oauth (id,encrypted_refresh_token,site_url) VALUES ('primary',${encrypted},${gscProperty()})
    ON CONFLICT (id) DO UPDATE SET encrypted_refresh_token=EXCLUDED.encrypted_refresh_token,site_url=EXCLUDED.site_url,connected_at=now()`;
}
export async function disconnectGsc() {
  const sql = await database();
  await sql`DELETE FROM td_seo_google_oauth WHERE id='primary'`;
}
export async function gscOAuthAccessToken(): Promise<string | null> {
  if (!gscOAuthReady()) return null;
  const sql = await database();
  const rows = await sql`SELECT encrypted_refresh_token,site_url FROM td_seo_google_oauth WHERE id='primary'`;
  if (!rows[0] || rows[0].site_url !== gscProperty()) return null;
  const refresh = decryptGsc(String(rows[0].encrypted_refresh_token), "gsc-refresh");
  const data = await gscTokenRequest({grant_type: "refresh_token", refresh_token: refresh});
  if (!data.access_token) throw new Error("Google token missing");
  return data.access_token;
}
