import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, default: "" },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    purpose: {
      type: String,
      enum: ["Certified Farmer", "Support Request", "Partner / Vendor", "General Inquiry", ""],
      default: "",
    },
    certificationNumber: { type: String, default: "" },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["New", "Read", "Replied"],
      default: "New",
    },
  },
  { timestamps: true }
);

const Feedback = mongoose.model("Feedback", feedbackSchema);

export default Feedback;
