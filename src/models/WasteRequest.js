import mongoose from "mongoose";

const wasteRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    role: {
      type: String,
      enum: ["Farmer", "Trader", "Food Processor", "Distributor", "Aggregator", "Waste Collector", "Other"],
      required: true,
    },
    produceType: { type: String, required: true },
    quantity: { type: String, required: true },
    condition: {
      type: String,
      enum: ["Fresh but unsold", "Slightly damaged", "Processing grade", "Only for compost / bio-energy"],
      required: true,
    },
    availability: {
      type: String,
      enum: ["Immediate", "Within 24 hours", "2–3 days", "Weekly"],
      required: true,
    },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Matched", "Completed", "Closed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const WasteRequest = mongoose.model("WasteRequest", wasteRequestSchema);

export default WasteRequest;
