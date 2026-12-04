// Callers must connectMongo() first.
import crypto from "crypto";
import mongoose from "mongoose";

// A small fixed-window rate limiter kept in MongoDB, so it works across serverless
// instances. Keys are hashed, so no email or IP is stored in clear.
let indexReady;
function collection() {
  const col = mongoose.connection.db.collection("rate_limits");
  if (!indexReady) {
    indexReady = col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => {
      indexReady = undefined;
    });
  }
  return col;
}

/** Counts one attempt for `key`. Returns true when the caller is over `max` in the window. */
export async function isRateLimited(key, max, windowMs) {
  try {
    const col = collection();
    const id = crypto.createHash("sha256").update(String(key)).digest("hex");
    const now = new Date();
    const doc = await col.findOneAndUpdate(
      { _id: id, expiresAt: { $gt: now } },
      { $inc: { count: 1 } },
      { returnDocument: "after" }
    );
    if (doc) return doc.count > max;
    await col.replaceOne({ _id: id }, { count: 1, expiresAt: new Date(now.getTime() + windowMs) }, { upsert: true });
    return false;
  } catch (e) {
    // Never lock people out because the limiter itself failed.
    console.error("[rateLimit]", e.message);
    return false;
  }
}

/** True when `key` is already over `max` in its current window. Doesn't count an attempt. */
export async function isOverLimit(key, max) {
  try {
    const id = crypto.createHash("sha256").update(String(key)).digest("hex");
    const doc = await collection().findOne({ _id: id, expiresAt: { $gt: new Date() } });
    return (doc?.count || 0) >= max;
  } catch (e) {
    console.error("[rateLimit]", e.message);
    return false;
  }
}

/** The caller's IP from Vercel's forwarding headers (a Headers object or a plain object). */
export function clientIp(headers) {
  const get = (k) => (typeof headers?.get === "function" ? headers.get(k) : headers?.[k]);
  return String(get("x-forwarded-for") || get("x-real-ip") || "").split(",")[0].trim() || "unknown";
}
