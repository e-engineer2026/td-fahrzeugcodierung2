import test from "node:test";
import assert from "node:assert/strict";
import { parseBusinessRating } from "../app/lib/businessRatingInput.ts";

test("accepts verified rating, count and local calendar date", () => {
  assert.deepEqual(parseBusinessRating("5,0", "11", "2026-12-21", "2026-12-21"),
    { rating: 5, reviewCount: 11, checkedAt: "2026-12-21" });
});

test("rejects out-of-range values, impossible dates and future dates", () => {
  for (const [stars, count, date] of [
    ["5.1", "11", "2026-12-21"], ["4.99", "11", "2026-12-21"],
    ["5", "0", "2026-12-21"], ["5", "1e2", "2026-12-21"],
    ["5", "11", "2026-02-30"], ["5", "11", "2026-12-22"],
  ]) assert.equal(parseBusinessRating(stars, count, date, "2026-12-21"), null);
});
