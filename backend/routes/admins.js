import { Router } from "express";
import Admin from "../models/Admin.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { name, email, role } = req.body ?? {};
    if (![name, email, role].every(value => typeof value === "string" && value.trim())) {
      return res.status(400).json({ message: "Name, email, and role are required." });
    }

    const admin = await Admin.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: role.trim()
    });

    return res.status(201).json({
      message: "Admin details saved successfully.",
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (_req, res, next) => {
  try {
    const admins = await Admin.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ admins });
  } catch (error) {
    next(error);
  }
});

export default router;
