import crypto from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/next-auth";

export const BOOKING_TOKEN_HEADER = "x-booking-token";
const TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export function createBookingToken() {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, hash: hashBookingToken(token) };
}

export function hashBookingToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function tokenMatches(token, storedHash) {
  if (!token || !storedHash) return false;
  const a = Buffer.from(hashBookingToken(token), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * True if the caller may act on this booking: either they hold the booking's
 * secret token (guest checkout flow), or they are the signed-in client who owns it.
 * `booking` must be loaded with `+accessTokenHash` and `createdAt`.
 */
export async function canAccessBooking(req, booking, tokenOverride) {
  const token = tokenOverride ?? req.headers.get(BOOKING_TOKEN_HEADER);
  // The guest token only covers checkout and scheduling; after that, members sign in.
  const tokenFresh = !booking.createdAt || Date.now() - new Date(booking.createdAt).getTime() < TOKEN_TTL_MS;
  if (tokenFresh && tokenMatches(token, booking.accessTokenHash)) return true;

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId || session.user.role === "therapist") return false;
  return String(booking.user?._id ?? booking.user) === String(userId);
}
