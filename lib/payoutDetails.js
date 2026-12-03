// Where a therapist's earnings are sent: a UPI ID or an Indian bank account.
// Shared by the therapist form (client) and the API (server), so both check the same rules.

export const PAYOUT_METHODS = ["upi", "bank"];

const UPI_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/;
// 4 letters (bank), a zero, then 6 letters/digits (branch). E.g. HDFC0001234.
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_RE = /^\d{9,18}$/;
const NAME_RE = /^[\p{L}][\p{L}\p{M} .'-]{1,99}$/u;

const clean = (v) => String(v ?? "").trim();

/**
 * Checks and tidies what the therapist typed.
 * Returns { value } ready to save, or { error, field } with a message to show.
 */
export function normalizePayout(input = {}) {
  const method = clean(input.method);
  if (!PAYOUT_METHODS.includes(method)) return { error: "Choose UPI or bank account.", field: "method" };

  const accountHolder = clean(input.accountHolder).replace(/\s+/g, " ");
  if (!NAME_RE.test(accountHolder)) {
    return { error: "Enter the name exactly as it appears on the account.", field: "accountHolder" };
  }

  if (method === "upi") {
    const upiId = clean(input.upiId).toLowerCase();
    if (!UPI_RE.test(upiId)) return { error: "Enter a valid UPI ID, like name@okhdfcbank.", field: "upiId" };
    return { value: { method, accountHolder, upiId } };
  }

  const accountNumber = clean(input.accountNumber).replace(/[\s-]/g, "");
  if (!ACCOUNT_RE.test(accountNumber)) {
    return { error: "Account numbers are 9 to 18 digits.", field: "accountNumber" };
  }
  if (input.accountNumberConfirm !== undefined && clean(input.accountNumberConfirm).replace(/[\s-]/g, "") !== accountNumber) {
    return { error: "The two account numbers don't match.", field: "accountNumberConfirm" };
  }
  const ifsc = clean(input.ifsc).toUpperCase();
  if (!IFSC_RE.test(ifsc)) return { error: "Enter a valid 11-character IFSC code, like HDFC0001234.", field: "ifsc" };
  return { value: { method, accountHolder, accountNumber, ifsc } };
}

/** Last 4 digits only: what the therapist sees of their own saved account number. */
export function maskAccount(n) {
  const s = String(n || "");
  return s ? `•••• ${s.slice(-4)}` : "";
}

/** One line describing where a payout went, kept on the ledger row (account number masked). */
export function payoutSummary(p) {
  if (!p?.method) return "";
  return p.method === "upi" ? `UPI ${p.upiId}` : `A/c ${maskAccount(p.accountNumber)} · ${p.ifsc}`;
}
