import express from "express";
import { auth } from "../middleware/auth.js";
import Complaint from "../models/Complaint.js";
import Department from "../models/Department.js";
import { makeTicketId } from "../utils/ticket.js";

const router = express.Router();

async function callAI(text) {
  const r = await fetch(`${process.env.AI_SERVICE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  if (!r.ok) throw new Error("AI service failed");
  return r.json();
}

/** SLA rules
 * High   -> 12 hours
 * Medium -> 24 hours
 * Low    -> 48 hours
 */
function computeSlaDueAt(priority) {
  const now = Date.now();
  const hours =
    priority === "High" ? 12 :
    priority === "Medium" ? 24 :
    48;
  return new Date(now + hours * 60 * 60 * 1000);
}

/** Escalation Rules:
 * If overdue AND not resolved => mark Escalated
 */
async function runEscalations() {
  const now = new Date();

  const overdue = await Complaint.find({
    slaDueAt: { $ne: null, $lte: now },
    status: { $ne: "Resolved" }
  }).limit(200);

  let updated = 0;

  for (const c of overdue) {
    if (c.status !== "Escalated") {
      c.status = "Escalated";
      c.escalationLevel = (c.escalationLevel || 0) + 1;
      c.escalatedAt = c.escalatedAt || new Date();
      c.remarks.push({
        by: null,
        text: `Auto-escalated by SLA engine. Deadline missed (SLA due: ${c.slaDueAt?.toISOString()}).`
      });
      await c.save();
      updated++;
    }
  }

  return { scanned: overdue.length, updated };
}

/** Run SLA Escalation manually
 * POST /complaints/escalations/run
 */
router.post("/escalations/run", auth(["admin", "officer"]), async (req, res) => {
  const result = await runEscalations();
  res.json({ message: "Escalation run completed", ...result });
});

/**
 * Create complaint (citizen)
 * Accept BOTH:
 * - locationText (new)
 * - location (old)
 * Accept:
 * - lat, lng
 * - imageUrl
 */
router.post("/", auth(["citizen"]), async (req, res) => {
  const {
    text,
    locationText = "",
    location = "", // backward compatibility
    lat = null,
    lng = null,
    imageUrl = ""
  } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Complaint text is required" });
  }

  const finalLocationText = (locationText || location || "").trim();

  const ai = await callAI(text);
  const dept = await Department.findOne({ name: ai.department });

  const ticketId = makeTicketId();
  const slaDueAt = computeSlaDueAt(ai.priority);

  const complaint = await Complaint.create({
    ticketId,
    userId: req.user.id,
    originalText: text,
    detectedLanguage: ai.detectedLanguage,
    translatedText: ai.translatedText,
    category: ai.category,
    departmentId: dept?._id || null,
    priority: ai.priority,
    status: "Pending",

    locationText: finalLocationText,
    geo: {
      lat: lat !== null && lat !== "" ? Number(lat) : null,
      lng: lng !== null && lng !== "" ? Number(lng) : null
    },

    imageUrl: imageUrl || "",

    slaDueAt,
    escalationLevel: 0,
    escalatedAt: null
  });

  res.json({ ticketId, complaint, ai });
});

router.get("/my", auth(["citizen"]), async (req, res) => {
  res.set("Cache-Control", "no-store");
  const list = await Complaint.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

router.get("/:ticketId", auth(), async (req, res) => {
  res.set("Cache-Control", "no-store");

  const c = await Complaint.findOne({ ticketId: req.params.ticketId }).populate("departmentId", "name");
  if (!c) return res.status(404).json({ message: "Ticket not found" });

  if (req.user.role === "citizen" && String(c.userId) !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (req.user.role === "officer" && String(c.departmentId?._id || c.departmentId) !== String(req.user.departmentId)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  res.json(c);
});

router.patch("/:id/status", auth(["officer", "admin"]), async (req, res) => {
  const { status, remark = "" } = req.body;

  const c = await Complaint.findById(req.params.id);
  if (!c) return res.status(404).json({ message: "Not found" });

  // officer can only update complaints of their dept
  if (req.user.role === "officer" && String(c.departmentId) !== String(req.user.departmentId)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (status) c.status = status;
  if (remark) c.remarks.push({ by: req.user.id, text: remark });

  await c.save();
  res.json(c);
});

/**
 * ✅ GET /complaints  (officer/admin)
 * Default officer view: own dept + unassigned
 * Demo mode (all=1): officer can view ALL complaints
 */
router.get("/", auth(["officer", "admin"]), async (req, res) => {
  res.set("Cache-Control", "no-store");

  const { priority, status, all } = req.query;
  const q = {};

  if (req.user.role === "officer" && all !== "1") {
    q.$or = [
      { departmentId: req.user.departmentId },
      { departmentId: null }
    ];
  }

  if (priority) q.priority = priority;
  if (status) q.status = status;

  const list = await Complaint.find(q).sort({ createdAt: -1 });
  res.json(list);
});

export default router;