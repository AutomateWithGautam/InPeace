import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// A habit or 30-day program a client is tracking. Days are YYYY-MM-DD in IST.
const habitSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    emoji: { type: String, trim: true, maxlength: 8, default: "🌱" },
    // Key from lib/habits.js PROGRAMS, or empty for a custom habit.
    program: { type: String, trim: true, default: "" },
    // Day the habit (or the current run of the program) started.
    startDay: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    completions: { type: [String], default: [] },
    restarts: { type: Number, default: 0 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

habitSchema.plugin(toJSON);

export default mongoose.models.Habit || mongoose.model("Habit", habitSchema);
