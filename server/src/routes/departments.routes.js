import express from "express";
import { auth } from "../middleware/auth.js";
import Department from "../models/Department.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/", auth(["admin"]), async (req, res) => {
  const dept = await Department.create({ name: req.body.name });
  res.json(dept);
});

router.get("/", auth(["admin"]), async (req, res) => {
  const depts = await Department.find().populate("officerIds", "name email role");
  res.json(depts);
});

router.post("/:deptId/assign/:officerId", auth(["admin"]), async (req, res) => {
  const { deptId, officerId } = req.params;
  const dept = await Department.findById(deptId);
  const officer = await User.findById(officerId);
  if (!dept || !officer) return res.status(404).json({ message: "Not found" });

  officer.role = "officer";
  officer.departmentId = dept._id;
  await officer.save();

  if (!dept.officerIds.includes(officer._id)) {
    dept.officerIds.push(officer._id);
    await dept.save();
  }

  res.json({ message: "Assigned", deptId, officerId });
});

export default router;
