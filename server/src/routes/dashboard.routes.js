import express from "express";
import { auth } from "../middleware/auth.js";
import Complaint from "../models/Complaint.js";
import Department from "../models/Department.js";

const router = express.Router();

router.get("/stats", auth(["admin"]), async (req, res) => {
  const total = await Complaint.countDocuments();
  const pending = await Complaint.countDocuments({ status: "Pending" });
  const inProgress = await Complaint.countDocuments({ status: "In Progress" });
  const resolved = await Complaint.countDocuments({ status: "Resolved" });

  const high = await Complaint.countDocuments({ priority: "High" });
  const medium = await Complaint.countDocuments({ priority: "Medium" });
  const low = await Complaint.countDocuments({ priority: "Low" });

  const departments = await Department.find();
  const deptStats = [];
  for (const d of departments) {
    const c = await Complaint.countDocuments({ departmentId: d._id });
    deptStats.push({ department: d.name, count: c });
  }

  res.json({ total, pending, inProgress, resolved, high, medium, low, deptStats });
});

export default router;
