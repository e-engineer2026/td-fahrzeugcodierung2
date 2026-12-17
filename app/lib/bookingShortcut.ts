// Use the rendered booking control so the calendar, tracking and payment
// flow always receive the same validated selection as the cart.
export function openSelectedBooking(): boolean {
  const cart = document.getElementById("konfigurator");
  if (cart && !(Number(cart.dataset.selectionCount) > 0)) return false;

  const scope = cart ?? document.getElementById("direktbuchung");
  if (!scope) return false;

  if (cart && !cart.dataset.calUrl) {
    const message = cart.querySelector<HTMLElement>("[data-booking-blocked]");
    if (message?.dataset.bookingBlocked === "vehicle") {
      const field = cart.querySelector<HTMLInputElement>("[data-booking-missing]");
      if (field) {
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: "center" });
      } else {
        window.location.hash = "pauschalleistungen";
      }
    } else {
      message?.focus({ preventScroll: true });
      (message ?? cart).scrollIntoView({ block: "center" });
    }
    return true;
  }

  const trigger = scope.querySelector<HTMLButtonElement>("button[data-booking-trigger]");
  if (!trigger || trigger.disabled) return false;
  if (trigger.getAttribute("aria-expanded") !== "true") trigger.click();
  requestAnimationFrame(() => {
    if (!trigger.isConnected) return;
    const target = scope.querySelector<HTMLElement>("[data-booking-calendar]") ?? trigger;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  });
  return true;
}
