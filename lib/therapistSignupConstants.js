/** Shared therapist application + account fields (country list, phone codes, languages). */

const PHONE_RULES = {
  "+91":  { min: 10, max: 10, country: "India" },
  "+1":   { min: 10, max: 10, country: "US/Canada" },
  "+44":  { min: 10, max: 11, country: "UK" },
  "+61":  { min: 9,  max: 9,  country: "Australia" },
  "+86":  { min: 11, max: 11, country: "China" },
  "+81":  { min: 10, max: 11, country: "Japan" },
  "+82":  { min: 10, max: 11, country: "South Korea" },
  "+66":  { min: 9,  max: 9,  country: "Thailand" },
  "+84":  { min: 9,  max: 10, country: "Vietnam" },
  "+60":  { min: 9,  max: 10, country: "Malaysia" },
  "+62":  { min: 9,  max: 13, country: "Indonesia" },
  "+94":  { min: 9,  max: 9,  country: "Sri Lanka" },
  "+65":  { min: 8,  max: 8,  country: "Singapore" },
  "+852": { min: 8,  max: 8,  country: "Hong Kong" },
  "+886": { min: 9,  max: 9,  country: "Taiwan" },
  "+63":  { min: 10, max: 10, country: "Philippines" },
  "+971": { min: 9,  max: 9,  country: "UAE" },
  "+49":  { min: 10, max: 11, country: "Germany" },
  "+33":  { min: 9,  max: 9,  country: "France" },
  "+39":  { min: 9,  max: 10, country: "Italy" },
  "+34":  { min: 9,  max: 9,  country: "Spain" },
  "+31":  { min: 9,  max: 9,  country: "Netherlands" },
  "+46":  { min: 9,  max: 9,  country: "Sweden" },
  "+47":  { min: 8,  max: 8,  country: "Norway" },
  "+41":  { min: 9,  max: 9,  country: "Switzerland" },
  "+27":  { min: 9,  max: 9,  country: "South Africa" },
  "+55":  { min: 10, max: 11, country: "Brazil" },
  "+52":  { min: 10, max: 10, country: "Mexico" },
};

/**
 * Validates a phone number against the expected length for its country code.
 * Returns an error string if invalid, or "" if valid.
 */
export function validatePhone(countryCode, digits) {
  const cleaned = String(digits || "").replace(/\D/g, "");
  if (!cleaned) return "Phone number is required.";

  const rule = PHONE_RULES[countryCode];
  if (!rule) {
    if (cleaned.length < 7 || cleaned.length > 15) {
      return "Enter a valid phone number (7–15 digits).";
    }
    return "";
  }

  if (rule.min === rule.max) {
    if (cleaned.length !== rule.min) {
      return `${rule.country} phone numbers must be exactly ${rule.min} digits.`;
    }
  } else {
    if (cleaned.length < rule.min || cleaned.length > rule.max) {
      return `${rule.country} phone numbers must be ${rule.min}–${rule.max} digits.`;
    }
  }

  return "";
}

/**
 * Returns the expected digit length hint for a given country code (e.g. "10 digits").
 */
export function phoneDigitHint(countryCode) {
  const rule = PHONE_RULES[countryCode];
  if (!rule) return "7–15 digits";
  if (rule.min === rule.max) return `${rule.min} digits`;
  return `${rule.min}–${rule.max} digits`;
}

export { PHONE_RULES };

export const PHONE_COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US/CA +1" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+86", label: "CN +86" },
  { code: "+81", label: "JP +81" },
  { code: "+82", label: "KR +82" },
  { code: "+66", label: "TH +66" },
  { code: "+84", label: "VN +84" },
  { code: "+60", label: "MY +60" },
  { code: "+62", label: "ID +62" },
  { code: "+94", label: "LK +94" },
  { code: "+65", label: "SG +65" },
  { code: "+852", label: "HK +852" },
  { code: "+886", label: "TW +886" },
  { code: "+63", label: "PH +63" },
  { code: "+971", label: "AE +971" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+39", label: "IT +39" },
  { code: "+34", label: "ES +34" },
  { code: "+31", label: "NL +31" },
  { code: "+46", label: "SE +46" },
  { code: "+47", label: "NO +47" },
  { code: "+41", label: "CH +41" },
  { code: "+27", label: "ZA +27" },
  { code: "+55", label: "BR +55" },
  { code: "+52", label: "MX +52" },
];

export const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Singapore",
  "United Arab Emirates",
  "Germany",
  "France",
  "Japan",
  "South Korea",
  "Netherlands",
  "Spain",
  "Italy",
  "Brazil",
  "Mexico",
  "South Africa",
  "Other",
];

export const LANGUAGE_OPTIONS = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Japanese",
  "Arabic",
  "Portuguese",
  "Other",
];
