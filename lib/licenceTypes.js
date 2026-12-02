// Kinds of professional credential a therapist can apply with, and where an admin
// checks them. Shared by the signup form, profile editor, admin review and API.
export const LICENCE_TYPES = [
  {
    id: "rci",
    label: "Clinical / Rehabilitation Psychologist (RCI)",
    numberLabel: "RCI registration number (CRR No.)",
    issuerLabel: null,
    certificateHint: "Your RCI registration certificate",
    register: { name: "Rehabilitation Council of India", url: "https://rehabcouncil.nic.in" },
  },
  {
    id: "medical",
    label: "Psychiatrist (NMC / State Medical Council)",
    numberLabel: "Medical registration number",
    issuerLabel: "Medical council (e.g. NMC, Maharashtra Medical Council)",
    certificateHint: "Your medical council registration certificate",
    register: { name: "National Medical Commission – Indian Medical Register", url: "https://www.nmc.org.in" },
  },
  {
    id: "counsellor",
    label: "Counsellor / Psychologist (degree-qualified)",
    numberLabel: "Degree & university (e.g. M.A. Psychology, Delhi University)",
    issuerLabel: null,
    certificateHint: "Your master's degree certificate in psychology/counselling",
    register: null,
  },
  {
    id: "other",
    label: "Licensed outside India",
    numberLabel: "Licence number",
    issuerLabel: "Licensing body and country",
    certificateHint: "Your licence certificate",
    register: null,
  },
];

export const LICENCE_TYPE_IDS = LICENCE_TYPES.map((t) => t.id);
export const licenceType = (id) => LICENCE_TYPES.find((t) => t.id === id) || null;

export const CERTIFICATE_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export const CERTIFICATE_MAX_BYTES = 3 * 1024 * 1024;
