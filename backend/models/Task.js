import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "", trim: true },
  assignedTo: { type: String, required: true, trim: true },
  status: { type: String, enum: ["Pending", "In Progress", "Finished", "Completed"], default: "Pending" },
  dueDate: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);
