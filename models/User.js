import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

// USER SCHEMA
const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      private: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    // Set by the NextAuth adapter when the member opens a magic sign-in link.
    emailVerified: {
      type: Date,
    },
    questionnaireAnswers: {
      type: mongoose.Schema.Types.Mixed,
    },
    planName: {
      type: String,
    },
    subscriptionId: {
      type: String,
    },
    // A subscription checkout that hasn't been authorised yet. Promoted to
    // subscriptionId only once Cashfree reports it ACTIVE, so an abandoned or
    // malicious checkout can't detach the user's live subscription.
    pendingSubscriptionId: {
      type: String,
    },
    subscriptionStatus: {
      type: String,
    },
    // Plan of the live / pending subscription. Kept apart from planName (which a Starter
    // purchase changes) so a renewal that recovers after a failed charge restores the right plan.
    subscriptionPlanName: {
      type: String,
    },
    pendingPlanName: {
      type: String,
    },
    // Last successful monthly charge: the paid-through date if Cashfree can't give one.
    lastChargedAt: {
      type: Date,
    },
    // Replaced subscriptions whose cancel at Cashfree failed; retried later so the
    // member is never billed for two plans.
    subscriptionsToCancel: {
      type: [String],
      default: undefined,
    },
    // Set when the member cancels: paid features stay on until this date, then switch off.
    accessEndsAt: {
      type: Date,
    },
    onboardingEmailSent: {
      type: Boolean,
      default: false,
    },
    // Used in the Stripe webhook to identify the user in Stripe and later create Customer Portal or prefill user credit card details
    customerId: {
      type: String,
      validate(value) {
        return value.includes("cus_");
      },
    },
    // Used in the Stripe webhook. should match a plan in config.js file.
    priceId: {
      type: String,
      validate(value) {
        return value.includes("price_");
      },
    },
    // Used to determine if the user has access to the product—it's turn on/off by the Stripe webhook
    // Client opted in to showing a 2-week check-in summary (no notes) to their therapist.
    shareCheckinsWithTherapist: {
      type: Boolean,
      default: false,
    },
    hasAccess: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// add plugin that converts mongoose to json
userSchema.plugin(toJSON);

export default mongoose.models.User || mongoose.model("User", userSchema);
