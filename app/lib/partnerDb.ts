import { shopDatabase } from "./guideShopDb";
export async function partners() {
  const sql = shopDatabase();
  await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS td_firms(uid text unique not null,code text primary key,name text not null,contact text,interest text,logo text,active boolean default false)`,
    sql`CREATE TABLE IF NOT EXISTS td_partner_jobs(id uuid primary key,code text references td_firms(code),own boolean not null,created timestamptz default now(),vehicle text,work text,contact text,fin text,uploads jsonb,files text[],state text default 'Anfrage',details text default '',report text default '',cents int default 0,travel int default 0,fee int default 0,month text,version int default 1)`,
    sql`CREATE INDEX IF NOT EXISTS td_partner_code ON td_partner_jobs(code,created)`,
    sql`CREATE TABLE IF NOT EXISTS td_partner_month(code text references td_firms(code),month text,total bigint,doc text,primary key(code,month))`,
  ]);
  return sql;
}
