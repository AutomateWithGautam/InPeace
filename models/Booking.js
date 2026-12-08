import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

const bookingSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    planType: {
      type: String,
      enum: ["starter", "advanced"],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending_payment",
        "paid",
        "session_booked",
        "session_completed",
        "completed",
        "cancelled",
      ],
      default: "pending_payment",
    },
    sessionsTotal: {
      type: Number,
      default: 1,
    },
    // Advanced Care: the mandate is authorised for ₹1 and the first ₹4000 charge comes
    // ~2 days later. Until then only 1 of the 3 sessions is unlocked.
    awaitingFirstCharge: {
      type: Boolean,
    },
    sessionsUsed: {
      type: Number,
      default: 0,
    },
    orderId: {
      type: String,
    },
    // Every subscription checkout started for this booking (a retry makes a new one), so a
    // mandate the member approved earlier can still be matched when it activates.
    // Lifetime count of sessions scheduled on this booking (sessionsUsed resets each month).
    sessionsBookedTotal: {
      type: Number,
    },
    subscriptionIds: {
      type: [String],
      default: undefined,
    },
    // Every one-time order this booking was checked out with (a retry gets a new order id).
    orderIds: {
      type: [String],
      default: undefined,
    },
    // Set when Cashfree reports a full refund: the booking ends and can't be scheduled.
    refundedAt: {
      type: Date,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    calendlyEventUrl: {
      type: String,
    },
    amount: {
      type: Number,
    },
    currency: {
      type: String,
      default: "INR",
    },
    // When sessionsUsed was last reset for a new billing month (Advanced Care).
    // Guards against the first charge (2 days after signup) wiping month 1.
    sessionsResetAt: {
      type: Date,
    },
    // Subscription bookings: once cancelled, sessions can be scheduled only until this date.
    accessEndsAt: {
      type: Date,
    },
    // SHA-256 of the per-booking secret handed to the browser at creation.
    // Lets guest-checkout pages read/update their own booking before sign-in.
    accessTokenHash: {
      type: String,
      select: false,
      private: true,
    },
    // Written by the therapist after each session; shown on the client dashboard.
    sessionNotes: {
      type: [
        {
          sessionDate: { type: Date },
          // Who wrote it. Only that therapist sees it after a switch (older notes have none
          // and belong to the therapist the booking had then).
          therapist: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist" },
          summary: { type: String, trim: true, maxlength: 2000 },
          homework: { type: String, trim: true, maxlength: 1000 },
          // Set by the client: how the homework went. Shown to the therapist.
          homeworkStatus: { type: String, enum: ["done", "tried", "not_yet"] },
          homeworkUpdatedAt: { type: Date },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    // Each time the member moved this plan to another therapist (see libs/therapistSwitch.js).
    switches: {
      type: [
        {
          from: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist" },
          to: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist" },
          at: { type: Date, default: Date.now },
          reason: { type: String, enum: ["not_understood", "different_focus", "scheduling", "language", "other"] },
          note: { type: String, trim: true, maxlength: 500 },
        },
      ],
      default: undefined,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

bookingSchema.plugin(toJSON);

if (mongoose.models.Booking) {
  delete mongoose.models.Booking;
}

export default mongoose.model("Booking", bookingSchema);
