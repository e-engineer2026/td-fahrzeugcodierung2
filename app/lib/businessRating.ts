import "server-only";
import { shopDatabase } from "./guideShopDb";
import type { BusinessRating } from "./businessRatingInput";

export const businessRatingSource = "https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU";

export async function readBusinessRating(): Promise<BusinessRating | null> {
  try {
    const sql = shopDatabase();
    const [row] = await sql`SELECT stars_tenths, review_count, checked_at::text AS checked_at FROM td_business_rating WHERE id = 1`;
    return row ? { rating: Number(row.stars_tenths) / 10, reviewCount: Number(row.review_count), checkedAt: row.checked_at } : null;
  } catch (error) {
    // The table is first created when an authorized administrator saves.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "42P01") return null;
    throw error;
  }
}

export async function saveBusinessRating(value: BusinessRating) {
  const sql = shopDatabase();
  await sql`CREATE TABLE IF NOT EXISTS td_business_rating (
    id smallint PRIMARY KEY CHECK (id = 1),
    stars_tenths smallint NOT NULL CHECK (stars_tenths BETWEEN 10 AND 50),
    review_count integer NOT NULL CHECK (review_count > 0),
    checked_at date NOT NULL
  )`;
  await sql`INSERT INTO td_business_rating (id, stars_tenths, review_count, checked_at)
    VALUES (1, ${Math.round(value.rating * 10)}, ${value.reviewCount}, ${value.checkedAt}::date)
    ON CONFLICT (id) DO UPDATE SET stars_tenths = EXCLUDED.stars_tenths,
      review_count = EXCLUDED.review_count, checked_at = EXCLUDED.checked_at`;
}
