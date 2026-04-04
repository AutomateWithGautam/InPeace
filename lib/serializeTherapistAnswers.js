/** Prepare therapist questionnaire answers for JSON.stringify (e.g. sessionStorage). */
export function serializeTherapistAnswersForStorage(answers) {
  const out = { ...answers };
  if (out.photo instanceof File) {
    out.photo = {
      name: out.photo.name,
      size: out.photo.size,
      type: out.photo.type,
    };
  }
  return out;
}
