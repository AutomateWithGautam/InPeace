import crypto from "node:crypto";

// Encrypts small secrets (OAuth refresh tokens) before they're stored. The key is derived
// from NEXTAUTH_SECRET, so no extra setting is needed; if that secret is ever changed,
// stored tokens can't be read and therapists reconnect.
function key() {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return Buffer.from(crypto.hkdfSync("sha256", secret, "reliefy", "token-encryption-v1", 32));
}

export function seal(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

/** The original text, or null if it can't be decrypted (wrong key or tampered). */
export function open(sealed) {
  try {
    const [v, iv, tag, data] = String(sealed || "").split(".");
    if (v !== "v1") return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
