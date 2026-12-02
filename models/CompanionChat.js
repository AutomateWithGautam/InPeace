import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// One AI-companion conversation per client. Health data: deletable by the client at any time.
const companionChatSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    // Explicit consent (DPDP) before anything is stored or sent to the AI provider.
    consentAt: { type: Date },
    // Advanced Care only: let the companion read the therapist's latest homework.
    useTherapistNotes: { type: Boolean, default: false },
    messages: {
      type: [
        {
          role: { type: String, enum: ["user", "assistant"], required: true },
          content: { type: String, required: true, maxlength: 8000 },
          crisis: { type: Boolean, default: false },
          at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    // Messages sent today (IST day key) and lifetime trial messages for free users.
    usageDay: { type: String },
    usageCount: { type: Number, default: 0 },
    trialUsed: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

companionChatSchema.plugin(toJSON);

export default mongoose.models.CompanionChat || mongoose.model("CompanionChat", companionChatSchema);
