import "server-only";
import catalog from "../data/livePriceCatalog.generated.json";
import type { PriceRow } from "./livePriceKeys";

// Generated from the current real model and manufacturer catalogues at build time.
export function adminPriceCatalog(): PriceRow[] { return catalog as PriceRow[]; }
