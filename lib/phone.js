/**
 * Normalise a phone number to "+<digits>" (or "<digits>" if no country code was given).
 * Also repairs a doubled country code such as "+91+919876543210", which older
 * dashboard links could produce.
 */
export function normalizePhone(input) {
  let s = String(input || "").trim().replace(/[^\d+]/g, "");
  const lastPlus = s.lastIndexOf("+");
  if (lastPlus > 0) s = s.slice(lastPlus);
  const hasPlus = s.startsWith("+");
  const digits = s.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

export const isValidPhone = (normalized) => /^\+?\d{7,15}$/.test(normalized);
