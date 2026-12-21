export function parseBusinessRating(starsText: string, countText: string, checkedAt: string, today: string) {
  const stars = starsText.trim().replace(",", ".");
  const count = countText.trim();
  if (!/^[1-5](?:\.\d)?$/.test(stars) || Number(stars) > 5) return null;
  if (!/^\d{1,8}$/.test(count) || Number(count) < 1) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedAt) || checkedAt < "2007-01-01" || checkedAt > today) return null;
  const date = new Date(checkedAt + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== checkedAt) return null;
  return { rating: Number(stars), reviewCount: Number(count), checkedAt };
}

export type BusinessRating = NonNullable<ReturnType<typeof parseBusinessRating>>;
