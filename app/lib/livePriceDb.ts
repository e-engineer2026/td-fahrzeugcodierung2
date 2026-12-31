import "server-only";
import { shopDatabase } from "./guideShopDb";
import { validPrice, type PriceMap } from "./livePriceKeys";

let schema: Promise<unknown> | undefined;
async function priceDatabase() {
  const sql = shopDatabase();
  if (!schema) {
    schema = sql`CREATE TABLE IF NOT EXISTS td_service_price_overrides (
      price_key text PRIMARY KEY, price_eur integer NOT NULL CHECK (price_eur BETWEEN 1 AND 9999),
      version integer NOT NULL DEFAULT 1 CHECK (version > 0),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`.catch(error => { schema = undefined; throw error; });
  }
  await schema;
  return sql;
}
export async function priceRecords(): Promise<Record<string, {price: number; version: number}>> {
  if (process.env.VERCEL_ENV !== "production") return {};
  const sql = await priceDatabase();
  const rows = await sql`SELECT price_key, price_eur, version FROM td_service_price_overrides`;
  return Object.fromEntries(rows.map(row => [String(row.price_key), {price:Number(row.price_eur),version:Number(row.version)}]));
}
export async function readLivePrices(): Promise<PriceMap> {
  const records = await priceRecords();
  return Object.fromEntries(Object.entries(records).filter(([,row]) => validPrice(row.price)).map(([key,row]) => [key,row.price]));
}
export async function saveLivePrice(key: string, price: number, version: number) {
  if (process.env.VERCEL_ENV !== "production" || !validPrice(price) || !Number.isSafeInteger(version) || version < 0) throw new Error("Invalid price update");
  const sql = await priceDatabase();
  const rows = version === 0
    ? await sql`INSERT INTO td_service_price_overrides(price_key,price_eur) VALUES(${key},${price})
        ON CONFLICT(price_key) DO NOTHING RETURNING price_eur,version`
    : await sql`UPDATE td_service_price_overrides SET price_eur=${price},version=version+1,updated_at=now()
        WHERE price_key=${key} AND version=${version} RETURNING price_eur,version`;
  return rows[0] ? {price:Number(rows[0].price_eur),version:Number(rows[0].version)} : null;
}
