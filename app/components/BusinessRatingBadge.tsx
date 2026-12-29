"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { BusinessRating } from "../lib/businessRatingInput";

export default function BusinessRatingBadge({ profileUrl, detailed=false }: { profileUrl: string; detailed?: boolean }) {
  const [rating, setRating] = useState<BusinessRating | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/business-rating", { signal: controller.signal })
      .then(async response => response.ok ? response.json() : null)
      .then(data => {
        if (typeof data?.rating === "number" && typeof data.reviewCount === "number" &&
            typeof data.checkedAt === "string" && !controller.signal.aborted) setRating(data);
      })
      .catch(() => { /* Keep the direct profile link when no rating is available. */ });
    return () => controller.abort();
  }, []);
  const stars = rating?.rating.toLocaleString("de-DE", { minimumFractionDigits: 1 });
  const description = rating
    ? `Google: ${stars} von 5 Sternen, ${rating.reviewCount} Rezensionen · geprüft am ${rating.checkedAt.split("-").reverse().join(".")}`
    : "Google-Bewertungen ansehen";
  if(detailed) return <a className="td-review-profile" href={profileUrl} target="_blank" rel="noopener noreferrer">{description}</a>;
  return (
    <a href={profileUrl} className="td-top-google-rating" target="_blank" rel="noopener noreferrer" aria-label={description} title={description}>
      <Star aria-hidden="true" /><span><strong>{stars ?? "Google"}</strong></span>
    </a>
  );
}
