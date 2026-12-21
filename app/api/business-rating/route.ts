import { businessRatingSource, readBusinessRating } from "../../lib/businessRating";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET() {
  try {
    const rating = await readBusinessRating();
    return Response.json(rating
      ? { ...rating, source: businessRatingSource }
      : { rating: null, reviewCount: null, checkedAt: null, source: businessRatingSource }, { headers });
  } catch {
    return Response.json({ error: "Bewertung derzeit nicht abrufbar." }, { status: 503, headers });
  }
}
