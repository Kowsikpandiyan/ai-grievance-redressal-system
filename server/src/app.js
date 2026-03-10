import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import path from "path";
import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.routes.js";
import complaintsRoutes from "./routes/complaints.routes.js";
import departmentsRoutes from "./routes/departments.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import uploadRoutes from "./routes/upload.routes.js";

dotenv.config();

const app = express();
app.use(cors());

// IMPORTANT: keep json limit for normal requests
app.use(express.json({ limit: "2mb" }));

// morgan logs
app.use(morgan("dev"));

// ✅ serve uploaded images
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/complaints", complaintsRoutes);
app.use("/departments", departmentsRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/chat", chatRoutes);

// ✅ NEW upload route
app.use("/upload", uploadRoutes);

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log("Server running on", PORT)))
  .catch((e) => {
    console.error("DB error", e);
    process.exit(1);
  });