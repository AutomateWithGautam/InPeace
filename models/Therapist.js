import mongoose from "mongoose";
import toJSON from "./plugins/toJSON";

const therapistSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      trim: true,
      required: true,
    },
    lastName: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    // Password reset: we store only a SHA-256 hash of the emailed token.
    passwordResetHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    // Sessions signed in before this are no longer accepted (set when the password is reset).
    passwordChangedAt: { type: Date },
    // Set once the therapist proves they own the email (Google sign-in or a reset link).
    // Signup doesn't check the address, so until then the password may be someone else's.
    emailVerifiedAt: { type: Date },
    phone: {
      type: String,
      trim: true,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    countryOther: {
      type: String,
      trim: true,
    },
    license: {
      type: String,
      trim: true,
      required: true,
      maxlength: 160,
    },
    // See lib/licenceTypes.js. Older profiles may not have one yet.
    licenseType: {
      type: String,
      enum: ["rci", "medical", "counsellor", "other"],
    },
    // Issuing council/body where the type needs one (medical council, foreign regulator).
    licenseIssuer: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    // The certificate file itself lives in TherapistDocument (never sent to clients).
    certificateUploadedAt: {
      type: Date,
    },
    // Set by an admin after checking the credential against the register/certificate.
    licenseVerifiedAt: {
      type: Date,
    },
    licenseVerifiedBy: {
      type: String,
    },
    // Admin's note to the therapist when a profile is rejected (what to fix).
    reviewNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    yearsOfExperience: {
      type: Number,
    },
    therapyTypes: {
      type: [String],
      default: [],
    },
    specialties: {
      type: [String],
      default: [],
    },
    clientFocus: {
      type: [String],
      default: [],
    },
    language: {
      type: String,
    },
    languageOther: {
      type: String,
      trim: true,
    },
    availability: {
      type: [
        {
          day: { type: String, required: true },
          startTime: { type: String, required: true },
          endTime: { type: String, required: true },
        },
      ],
      default: [],
    },
    calendly: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
    },
    photo: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    // The therapist's Calendly account, connected so every booking on it reaches us (webhook).
    // The refresh token is encrypted (libs/secretBox.js). Never returned unless asked for.
    calendlyConnection: {
      type: new mongoose.Schema(
        {
          userUri: { type: String },
          organizationUri: { type: String },
          webhookUri: { type: String },
          schedulingUrl: { type: String },
          refreshToken: { type: String },
          connectedAt: { type: Date },
        },
        { _id: false }
      ),
      select: false,
    },
    // Where earnings are paid. Never returned unless asked for with select("+payout"):
    // only the payout-details API (masked) and the admin payouts page read it.
    payout: {
      type: new mongoose.Schema(
        {
          method: { type: String, enum: ["upi", "bank"], required: true },
          accountHolder: { type: String, trim: true, maxlength: 100, required: true },
          upiId: { type: String, trim: true, maxlength: 320 },
          accountNumber: { type: String, trim: true, maxlength: 18 },
          ifsc: { type: String, trim: true, uppercase: true, maxlength: 11 },
          updatedAt: { type: Date },
        },
        { _id: false }
      ),
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

therapistSchema.plugin(toJSON);

// Delete cached model so schema changes take effect during development HMR
if (mongoose.models.Therapist) {
  delete mongoose.models.Therapist;
}

export default mongoose.model("Therapist", therapistSchema);
