export type PriceMap = Record<string, number>;
export type PriceKind = "coding" | "retrofit" | "service" | "package";
export type PriceRow = { key: string; kind: PriceKind; name: string; group: string; base: number; count: number; example?: string };
export const priceKindLabels: Record<PriceKind,string> = {
  coding: "Codierungen", retrofit: "Nachrüstungen", service: "Service & Diagnose", package: "Pauschalleistungen",
};
// The same displayed coding and standard price share an override. Different factory
// variants with different standard prices remain independent.
export function codingPriceKey(name: string, base: number) {
  return JSON.stringify(["coding", name, base]);
}
export function retrofitPriceKey(id: string) { return JSON.stringify(["retrofit", id]); }
export function packagePriceKey(slug: string) { return JSON.stringify([slug.startsWith("service-") ? "service" : "package", slug]); }
export function validPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 9999;
}
export function livePrice(prices: PriceMap, key: string, base: number) {
  const value = Object.prototype.hasOwnProperty.call(prices, key) ? prices[key] : undefined;
  return validPrice(value) ? value : base;
}
export function priceCodings<T extends { name: string; price: number }>(entries: T[], prices: PriceMap): T[] {
  return entries.map(entry => ({ ...entry, price: livePrice(prices, codingPriceKey(entry.name, entry.price), entry.price) }));
}
export function priceRetrofits<T extends { id: string; price: number }>(entries: readonly T[], prices: PriceMap): T[] {
  return entries.map(entry => ({ ...entry, price: livePrice(prices, retrofitPriceKey(entry.id), entry.price) }));
}
export function pricePackages<T extends { slug: string; price: number }>(entries: readonly T[], prices: PriceMap): T[] {
  return entries.map(entry => ({ ...entry, price: livePrice(prices, packagePriceKey(entry.slug), entry.price) }));
}

// Standalone manufacturer catalogues have independent model-specific offers.
export function brandPriceKey(catalog: string, name: string, base: number, group: string) {
  return JSON.stringify(["brand",catalog,name,base,group]);
}
export const manualPriceOffers = [
  {slug:"manual-polo9n-pin",name:"PIN/Login auslesen – VW Polo 9N",price:19},
  {slug:"manual-polo9n-key",name:"Schlüssel anlernen – VW Polo 9N",price:29},
] as const;
export function manualPriceKey(slug:string){return JSON.stringify(["manual-service",slug]);}
