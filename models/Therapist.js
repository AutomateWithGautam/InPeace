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
