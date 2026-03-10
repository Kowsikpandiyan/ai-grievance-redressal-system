import mongoose from "mongoose";

const RemarkSchema = new mongoose.Schema(
  { by: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, text: String },
  { timestamps: true }
);

const ComplaintSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    originalText: { type: String, required: true },
    detectedLanguage: String,
    translatedText: String,

    category: String,
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Low" },

    // ✅ Added "Escalated"
    status: { type: String, enum: ["Pending", "In Progress", "Resolved", "Escalated"], default: "Pending" },

    // ✅ NEW: Location text + Geo coords (for live map)
    locationText: { type: String, default: "" },
    geo: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },

    imageUrl: { type: String, default: "" },

    // ✅ SLA / Accountability fields
    slaDueAt: { type: Date, default: null },             // deadline based on priority
    escalationLevel: { type: Number, default: 0 },       // 0 = none, 1 = first escalation, 2 = higher...
    escalatedAt: { type: Date, default: null },          // when it was first escalated

    remarks: [RemarkSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", ComplaintSchema);