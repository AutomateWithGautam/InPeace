import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// Payout ledger: one row per payment received for a therapist's client.
// The therapist's share is owed (status "due") until an admin marks it paid out.
const earningSchema = mongoose.Schema(
  {
    // Idempotency key: "order:<orderId>" or "sub:<subscriptionId>:<paymentId>".
    // The same payment reported twice (return page + webhook) is recorded once.
    key: { type: String, required: true, unique: true },
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "Therapist", required: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    planName: { type: String, required: true },
    currency: { type: String, default: "INR" },
    // Amounts in rupees (major units).
    grossAmount: { type: Number, required: true, min: 0 },
    platformFeePercent: { type: Number, required: true, min: 0, max: 100 },
    platformFee: { type: Number, required: true, min: 0 },
    therapistAmount: { type: Number, required: true, min: 0 },
    receivedAt: { type: Date, default: Date.now },
    // "reversed": the client was refunded before payout, so nothing is owed.
    status: { type: String, enum: ["due", "paid_out", "reversed"], default: "due", index: true },
    refundedAmount: { type: Number, min: 0 },
    // Cashfree refund ids already counted (webhooks are retried).
    refundIds: { type: [String], default: undefined },
    reversedAt: { type: Date },
    paidOutAt: { type: Date },
    // Bank/UPI transfer reference noted by the admin when paying out.
    payoutReference: { type: String, trim: true, maxlength: 120 },
    // Where it was sent, as it stood when marked paid (account number masked).
    payoutTo: { type: String, trim: true, maxlength: 200 },
    // A member switched therapist: part (or all) of this payment moved to the new one.
    // originalGrossAmount is what this row held before the move.
    originalGrossAmount: { type: Number, min: 0 },
    note: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

earningSchema.plugin(toJSON);

export default mongoose.models.Earning || mongoose.model("Earning", earningSchema);
