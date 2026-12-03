import { Router } from "express";
import User from "../models/User.js";

const router = Router();

// Return only the name property. MongoDB's _id and every other field are excluded.
router.get("/", async (_req, res, next) => {
  try {
    const users = await User.find({}, { _id: 0, name: 1 }).lean();
    res.json({ users: users.map(user => ({ name: user.name })) });
  } catch (error) {
    next(error);
  }
});

export default router;
