import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = Router();

// Fetch tasks assigned to a user. If no user is specified, return all assigned tasks.
router.get("/assigned", async (req, res, next) => {
  try {
    const filter = { assignedTo: { $exists: true, $ne: "" } };
    if (typeof req.query.user === "string" && req.query.user.trim()) {
      filter.assignedTo = req.query.user.trim();
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

// Update the status of an assigned task.
router.patch("/:id/status", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID." });
    }

    // "Completed" remains accepted for older records; "Finished" is the new status.
    const allowedStatuses = ["Pending", "In Progress", "Finished", "Completed"];
    if (typeof status !== "string" || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be Pending, In Progress, or Finished. Completed is also accepted for existing records."
      });
    }

    const task = await Task.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.json({ message: "Task status updated successfully.", task });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID." });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Assigned task deleted successfully.", taskId: task._id });
  } catch (error) {
    next(error);
  }
});

export default router;
