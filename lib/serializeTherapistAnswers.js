/**
 * Convert a File/Blob to a base64 data-URL string.
 * Resolves to null if the file is too large (>500 KB).
 */
function fileToBase64(file, maxBytes = 500_000) {
  return new Promise((resolve) => {
    if (!file || file.size > maxBytes) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/** Prepare therapist questionnaire answers for JSON.stringify (e.g. sessionStorage).
 *  This is async because it may need to convert a photo File to base64. */
export async function serializeTherapistAnswersForStorage(answers) {
  const out = { ...answers };
  if (out.photo instanceof File) {
    out.photo = await fileToBase64(out.photo);
  }
  return out;
}
