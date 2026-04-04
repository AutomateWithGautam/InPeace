/**
 * Format a plan amount for display. `currency` must match what you charge
 * in Stripe/Cashfree for that priceId (don’t show USD if you only bill in INR).
 *
 * @param {number} amount - Major units (e.g. 100 for one hundred rupees/dollars)
 * @param {string} [currency="INR"] - ISO 4217
 */
export function formatPlanPrice(amount, currency = "INR") {
  const locale =
    currency === "INR" ? "en-IN" : currency === "USD" ? "en-US" : undefined;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

/**
 * e.g. "₹100 / month" or "US$12 / month" when isSubscription is true
 */
export function formatPlanSubscriptionLine(amount, currency, isSubscription) {
  const p = formatPlanPrice(amount, currency);
  return isSubscription ? `${p} / month` : p;
}
