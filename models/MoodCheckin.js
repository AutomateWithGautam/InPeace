import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// One check-in per user per calendar day (IST). Re-checking in the same day overwrites it.
const moodCheckinSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // YYYY-MM-DD in Asia/Kolkata
    day: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    // 1 = really low … 5 = great
    mood: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 280,
    },
    // Optional extras (check-in 2.0). 1 = poor … 5 = great.
    sleep: { type: Number, min: 1, max: 5 },
    energy: { type: Number, min: 1, max: 5 },
    // Keys from lib/checkinTags.js
    tags: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

moodCheckinSchema.index({ user: 1, day: 1 }, { unique: true });
moodCheckinSchema.plugin(toJSON);

export default mongoose.models.MoodCheckin ||
  mongoose.model("MoodCheckin", moodCheckinSchema);
