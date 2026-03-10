import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["citizen", "officer", "admin"], default: "citizen" },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null }
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
