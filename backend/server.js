import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import userRoutes from "./routes/users.js";
import adminRoutes from "./routes/admins.js";
import taskRoutes from "./routes/tasks.js";
import Task from "./models/Task.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/daily_tasks";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Keep the API available even if MongoDB is temporarily offline. This makes
// the real cause visible through /api/health instead of silently failing to start.
app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: "ok",
    database: connected ? "connected" : "disconnected",
    message: connected ? "Backend and database are ready." : "Backend is running, but MongoDB is not connected."
  });
});

function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is not connected. Start MongoDB and check backend/.env (MONGODB_URI)."
    });
  }
  next();
}

app.use("/api/users", requireDatabase, userRoutes);
app.use("/api/admins", requireDatabase, adminRoutes);
app.use("/api/tasks", requireDatabase, taskRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.use((error, _req, res, _next) => {
  console.error("API error:", error);
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }
  res.status(500).json({ message: "Server error. Check the backend terminal." });
});

async function connectDatabase() {
  while (mongoose.connection.readyState !== 1) {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
      console.log("MongoDB connected");

      const taskCount = await Task.countDocuments();
      if (taskCount === 0) {
        await Task.create({
          title: "Complete the assigned project task",
          description: "Review the requirements, implement the solution, and submit the completed work.",
          assignedTo: "Arun",
          status: "Pending"
        });
        console.log("Sample assigned task inserted");
      }

      const userCount = await User.countDocuments();
      if (userCount === 0) {
        await User.insertMany([{ name: "Arun" }, { name: "Priya" }, { name: "Kavin" }]);
        console.log("Sample users inserted");
      }
      return;
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      console.error("Retrying MongoDB connection in 5 seconds...");
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
mongoose.connection.on("error", error => console.error("MongoDB error:", error.message));

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  void connectDatabase();
});
