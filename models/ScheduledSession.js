import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// One session booked on a therapist's Calendly, from our booking page or straight from their
// link. Keyed on the Calendly event so the page and the webhook never count it twice.
const scheduledSessionSchema = mongoose.Schema(
  {
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist", required: true, index: true },
    // Calendly scheduled event URI (https://api.calendly.com/scheduled_events/...).
    eventUri: { type: String, required: true, unique: true },
    // Calendly invitee URI; reschedules and cancellations refer to it.
    inviteeUri: { type: String, index: true },
    email: { type: String, trim: true, lowercase: true },
    name: { type: String, trim: true, maxlength: 200 },
    startTime: { type: Date },
    status: { type: String, enum: ["booked", "canceled", "rescheduled"], default: "booked" },
    // The paid booking this session was counted against (one of its sessions used).
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    counted: { type: Boolean, default: false },
    // Why it wasn't counted: a member with no paid session left, or someone who isn't a member.
    uncovered: { type: String, enum: ["no_paid_session", "not_a_member"] },
    // "page": our booking page reported it first; "webhook": Calendly did.
    source: { type: String, enum: ["page", "webhook"] },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

scheduledSessionSchema.index({ therapist: 1, startTime: -1 });
scheduledSessionSchema.plugin(toJSON);

if (mongoose.models.ScheduledSession) delete mongoose.models.ScheduledSession;

export default mongoose.model("ScheduledSession", scheduledSessionSchema);
