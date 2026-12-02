import mongoose from "mongoose";

// Private credential files (licence/degree certificate) uploaded by therapists.
// Only admins can read them; they are never included in any client-facing response.
const therapistDocumentSchema = mongoose.Schema(
  {
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist", required: true },
    kind: { type: String, enum: ["licence"], default: "licence" },
    fileName: { type: String, trim: true, maxlength: 200 },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

therapistDocumentSchema.index({ therapist: 1, kind: 1 }, { unique: true });

export default mongoose.models.TherapistDocument ||
  mongoose.model("TherapistDocument", therapistDocumentSchema);
