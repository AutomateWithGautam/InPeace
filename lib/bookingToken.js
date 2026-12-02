// Browser-side storage for the per-booking secret returned by POST /api/bookings.
// localStorage so it survives the payment redirect opening in a new tab.
const key = (bookingId) => `bookingToken:${bookingId}`;

export function saveBookingToken(bookingId, token) {
  if (!bookingId || !token) return;
  try {
    localStorage.setItem(key(bookingId), token);
  } catch {
    /* storage blocked — signed-in owner access still works */
  }
}

export function getBookingToken(bookingId) {
  if (!bookingId) return null;
  try {
    return localStorage.getItem(key(bookingId));
  } catch {
    return null;
  }
}

/** Headers for /api/bookings/[id] calls. */
export function bookingHeaders(bookingId, extra = {}) {
  const token = getBookingToken(bookingId);
  return token ? { ...extra, "x-booking-token": token } : extra;
}
