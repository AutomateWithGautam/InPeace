import { CERTIFICATE_MAX_BYTES, CERTIFICATE_MIME_TYPES } from "@/lib/licenceTypes";

// File signatures, so a renamed HTML/script file can't pose as a certificate.
const MAGIC = {
  "application/pdf": (b) => b.subarray(0, 5).toString("latin1") === "%PDF-",
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
};

/** Parses a data: URL upload. Returns { mimeType, data } or { error }. */
export function parseCertificate(dataUrl) {
  const m = /^data:([a-z/+.-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(dataUrl || ""));
  if (!m) return { error: "Upload a PDF, JPG, PNG or WEBP file." };
  const mimeType = m[1].toLowerCase();
  if (!CERTIFICATE_MIME_TYPES.includes(mimeType)) return { error: "Upload a PDF, JPG, PNG or WEBP file." };

  const data = Buffer.from(m[2], "base64");
  if (!data.length) return { error: "That file is empty." };
  if (data.length > CERTIFICATE_MAX_BYTES) return { error: "The file is over 3 MB. Please upload a smaller scan." };
  if (!MAGIC[mimeType](data)) return { error: "That file doesn't look like a valid PDF or image." };
  return { mimeType, data };
}
