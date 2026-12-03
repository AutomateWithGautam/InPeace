// Shared checks for therapist profile fields, used by the signup and profile-edit APIs
// and by the forms, so both sides agree on what's accepted.

export const MIN_PASSWORD = 8;
export const MAX_BIO = 2000;
// ~500 KB image as a base64 data URL.
export const MAX_PHOTO_BYTES = 500_000;
const MAX_PHOTO_DATA_URL = Math.ceil((MAX_PHOTO_BYTES * 4) / 3) + 100;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CALENDLY_RE = /^https:\/\/(www\.)?calendly\.com\/[A-Za-z0-9._~\-/]+$/;

/** Accepts "calendly.com/x", "http://calendly.com/x" etc. Returns { value } or { error }. */
export function normalizeCalendly(raw) {
  let v = String(raw ?? "").trim();
  if (!v) return { value: "" };
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  v = v.replace(/^http:\/\//i, "https://").replace(/[?#].*$/, "").replace(/\/+$/, "");
  if (!CALENDLY_RE.test(v)) {
    return { error: "Please use your Calendly link, e.g. https://calendly.com/your-name/session" };
  }
  return { value: v };
}

/** Only small PNG/JPEG/WebP data URLs. Returns { value } or { error }. "" clears the photo. */
export function validatePhoto(raw) {
  if (raw === "" || raw === null) return { value: "" };
  if (typeof raw !== "string" || !/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
    return { error: "Photo must be a JPG, PNG or WebP image." };
  }
  if (raw.length > MAX_PHOTO_DATA_URL) return { error: "Photo must be under 500 KB." };
  return { value: raw };
}

export function validateBio(raw) {
  const v = String(raw ?? "").trim();
  if (v.length > MAX_BIO) return { error: `Bio must be under ${MAX_BIO} characters.` };
  return { value: v };
}
