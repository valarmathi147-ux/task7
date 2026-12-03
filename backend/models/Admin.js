import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  role: { type: String, required: true, trim: true }
}, { timestamps: true });

export default mongoose.model("Admin", adminSchema);
