export const stages = [
  "Anfrage",
  "Rückfrage",
  "Angebot",
  "Termin",
  "Abgeschlossen",
  "Storniert",
] as const;
export const money = (n: number) =>
  (n / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
export function amounts(price: string, km: string) {
  if (
    !/^\d{1,6}([.,]\d{1,2})?$/.test(price) ||
    !/^\d{1,2}([.,]\d{1,2})?$/.test(km)
  )
    throw Error();
  const cents = Math.round(Number(price.replace(",", ".")) * 100),
    distance = Number(km.replace(",", "."));
  if (distance > 20) throw Error();
  return {
    cents,
    travel: Math.round(distance * 200),
    fee: Math.round(cents / 5),
  };
}
export function vinOK(v: string) {
  return !v || /^[A-HJ-NPR-Z0-9]{17}$/.test(v);
}
export type Firm = {
  code: string;
  name: string;
  active: boolean;
  contact: string;
  logo: string;
  interest: string;
  count: number;
  scans: number;
  links: number;
  converted: number;
  referred: number;
  booked: number;
  manual: boolean;
};
export type Job = {
  id: string;
  code: string;
  vehicle: string;
  work: string;
  contact: string;
  fin: string;
  state: string;
  details: string;
  report: string;
  cents: number;
  travel: number;
  fee: number;
  month: string;
  files: string[];
  version: number;
  own: boolean;
  channel: string;
  created: string;
};
export type View = {
  admin: boolean;
  firms: Firm[];
  jobs: Job[];
  statements: { code: string; month: string; total: number }[];
};
export const services = "Volkswagen · Audi · Škoda · SEAT · CUPRA · BMW · MINI";
export const cleanCode = (value: string) =>
  value.trim().toLowerCase().replace(/^td-/, "");
export const validCode = (value: string) =>
  /^(?:[0-9a-f]{8}|[0-9a-f]{16})$/.test(value);
export const visitId = (v: unknown) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v)
    ? v
    : null;
export function conversion(booked: number, visits: number) {
  return visits
    ? (booked / visits).toLocaleString("de-DE", {
        style: "percent",
        maximumFractionDigits: 1,
      })
    : "–";
}
