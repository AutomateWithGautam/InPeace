import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// The small daily ritual on the client dashboard (besides the mood check-in, which
// lives in MoodCheckin): a one-minute breath and a short private reflection.
// One document per user per IST calendar day. Never shown to therapists.
const dailyRitualSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    day: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    breathedAt: { type: Date },
    reflectionPrompt: { type: String, trim: true, maxlength: 200 },
    reflection: { type: String, trim: true, maxlength: 500 },
    reflectedAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

dailyRitualSchema.index({ user: 1, day: 1 }, { unique: true });
dailyRitualSchema.plugin(toJSON);

export default mongoose.models.DailyRitual || mongoose.model("DailyRitual", dailyRitualSchema);
