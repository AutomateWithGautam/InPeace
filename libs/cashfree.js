// Server-side Cashfree API access (PG + Subscriptions).
import crypto from "crypto";

// Same version the subscriptions are created with (create-checkout).
const SUBSCRIPTIONS_API_VERSION = "2025-01-01";

export function cashfreeEnv() {
  const isProduction = (process.env.CASHFREE_ENVIRONMENT || "TEST") === "PRODUCTION";
  return {
    apiUrl: isProduction ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg",
    headers: {
      "Content-Type": "application/json",
      "x-client-id": isProduction ? process.env.CASHFREE_APP_ID_PROD : process.env.CASHFREE_APP_ID_TEST,
      "x-client-secret": isProduction ? process.env.CASHFREE_SECRET_KEY_PROD : process.env.CASHFREE_SECRET_KEY_TEST,
    },
  };
}

async function call(method, path, body) {
  const { apiUrl, headers } = cashfreeEnv();
  const res = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      ...headers,
      "x-api-version": SUBSCRIPTIONS_API_VERSION,
      ...(body && { "x-idempotency-key": crypto.randomUUID() }),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Cashfree ${method} ${path} failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const fetchSubscription = (subscriptionId) =>
  call("GET", `/subscriptions/${encodeURIComponent(subscriptionId)}`);

export const cancelSubscription = (subscriptionId) =>
  call("POST", `/subscriptions/${encodeURIComponent(subscriptionId)}/manage`, {
    subscription_id: subscriptionId,
    action: "CANCEL",
  });
