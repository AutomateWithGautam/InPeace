// Calendly API v2: OAuth (PKCE) to connect a therapist's account, a webhook subscription on
// it, and verification of the webhooks it sends. Server only.
import crypto from "node:crypto";

const AUTH_URL = "https://auth.calendly.com";
const API_URL = "https://api.calendly.com";
export const WEBHOOK_EVENTS = ["invitee.created", "invitee.canceled"];

export function calendlyConfigured() {
  return Boolean(
    process.env.CALENDLY_CLIENT_ID && process.env.CALENDLY_CLIENT_SECRET && process.env.CALENDLY_WEBHOOK_SIGNING_KEY
  );
}

const baseUrl = () => String(process.env.NEXTAUTH_URL || "").replace(/\/+$/, "");
export const redirectUri = () => `${baseUrl()}/api/therapist/calendly/callback`;
export const webhookUrl = (therapistId) => `${baseUrl()}/api/calendly/webhook?t=${therapistId}`;

/** PKCE pair: the verifier stays with us (cookie), the challenge goes to Calendly. */
export function pkcePair() {
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function authorizeUrl(challenge) {
  const u = new URL(`${AUTH_URL}/oauth/authorize`);
  u.searchParams.set("client_id", process.env.CALENDLY_CLIENT_ID);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("redirect_uri", redirectUri());
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("code_challenge", challenge);
  return u.toString();
}

class CalendlyError extends Error {
  constructor(status, body) {
    super(`Calendly ${status}: ${body?.title || ""} ${body?.message || ""}`.trim());
    this.status = status;
    this.body = body;
  }
}

async function tokenRequest(params) {
  const basic = Buffer.from(`${process.env.CALENDLY_CLIENT_ID}:${process.env.CALENDLY_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${AUTH_URL}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Basic ${basic}` },
    body: new URLSearchParams(params).toString(),
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CalendlyError(res.status, body);
  return body; // { access_token, refresh_token, expires_in, owner, organization }
}

export function exchangeCode(code, verifier) {
  return tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(),
    client_id: process.env.CALENDLY_CLIENT_ID,
    code_verifier: verifier,
  });
}

/** Refresh tokens are single-use: the response carries a new one that must be stored. */
export function refreshAccess(refreshToken) {
  return tokenRequest({ grant_type: "refresh_token", refresh_token: refreshToken, client_id: process.env.CALENDLY_CLIENT_ID });
}

export async function revokeToken(token) {
  await fetch(`${AUTH_URL}/oauth/revoke`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.CALENDLY_CLIENT_ID,
      client_secret: process.env.CALENDLY_CLIENT_SECRET,
      token,
    }).toString(),
    cache: "no-store",
  }).catch(() => {});
}

async function api(accessToken, method, path, body) {
  const res = await fetch(path.startsWith("http") ? path : `${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, ...(body && { "Content-Type": "application/json" }) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new CalendlyError(res.status, json);
  return json;
}

export async function currentUser(accessToken) {
  return (await api(accessToken, "GET", "/users/me")).resource;
}

/**
 * Subscribes to this therapist's bookings and cancellations. Reuses the subscription if one
 * already exists for the same URL (a reconnect). Returns the subscription URI.
 */
export async function ensureWebhook(accessToken, { organization, user, url }) {
  try {
    const created = await api(accessToken, "POST", "/webhook_subscriptions", {
      url,
      events: WEBHOOK_EVENTS,
      organization,
      user,
      scope: "user",
    });
    return created.resource.uri;
  } catch (e) {
    if (e.status !== 409) throw e;
    const q = new URLSearchParams({ organization, user, scope: "user", count: "100" });
    const list = await api(accessToken, "GET", `/webhook_subscriptions?${q}`);
    const existing = (list.collection || []).find((s) => s.callback_url === url || s.url === url);
    if (!existing) throw e;
    return existing.uri;
  }
}

export function deleteWebhook(accessToken, webhookUri) {
  return api(accessToken, "DELETE", webhookUri).catch((e) => {
    if (e.status !== 404) throw e;
  });
}

/**
 * Checks the Calendly-Webhook-Signature header ("t=<unix>,v1=<hex>"): HMAC-SHA256 of
 * "<t>.<raw body>" with the app's webhook signing key, sent within the last 5 minutes.
 */
export function verifyWebhook(rawBody, header) {
  const key = process.env.CALENDLY_WEBHOOK_SIGNING_KEY;
  if (!key || !header) return false;
  const parts = Object.fromEntries(
    String(header)
      .split(",")
      .map((p) => p.trim().split("="))
      .filter((kv) => kv.length === 2)
  );
  const t = Number(parts.t);
  if (!parts.v1 || !Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = crypto.createHmac("sha256", key).update(`${parts.t}.${rawBody}`).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(String(parts.v1), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
