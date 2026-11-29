/** Send explicit interaction events only after analytics consent. */
export function trackAnalytics(event: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem("td_ga_consent") !== "granted") return;
  } catch {
    return;
  }
  const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.("event", event, params);
}
