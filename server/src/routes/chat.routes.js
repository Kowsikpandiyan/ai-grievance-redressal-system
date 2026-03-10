import express from "express";
import Complaint from "../models/Complaint.js";

const router = express.Router();

function detectLangUI(lang) {
  if (lang?.startsWith("ta")) return "ta";
  if (lang?.startsWith("te")) return "te";
  return "en";
}

const RESP = {
  en: {
    hi: "Hi! I can help you raise a complaint or track a ticket. Type: 'raise complaint' or 'track status'.",
    raise: "To raise a complaint: go to Citizen Dashboard → type your issue → submit. You will get a Ticket ID.",
    trackAsk: "Please send your Ticket ID like: TKT-XXXXXXXX",
    how: "Steps: Register/Login → Raise Complaint → Get Ticket ID → Track Status anytime.",
    dept: "Departments: Road, Water, Electricity(EB), Sanitation, Streetlight, Drainage."
  },
  ta: {
    hi: "வணக்கம்! புகார் பதிவு செய்யவும் அல்லது நிலையை பார்க்கவும் உதவுகிறேன். 'raise complaint' அல்லது 'track status' டைப் செய்யுங்கள்.",
    raise: "புகார் பதிவு: Citizen Dashboard → பிரச்சனை எழுதுங்கள் → Submit. Ticket ID கிடைக்கும்.",
    trackAsk: "உங்கள் Ticket ID அனுப்புங்கள்: TKT-XXXXXXXX",
    how: "Steps: Register/Login → Complaint → Ticket ID → Track Status.",
    dept: "Departments: Road, Water, Electricity(EB), Sanitation, Streetlight, Drainage."
  },
  te: {
    hi: "హాయ్! నేను ఫిర్యాదు నమోదు చేయడంలో లేదా టికెట్ స్టేటస్ చెక్ చేయడంలో సహాయపడతాను. 'raise complaint' లేదా 'track status' టైప్ చేయండి.",
    raise: "ఫిర్యాదు: Citizen Dashboard → సమస్య టైప్ → Submit. Ticket ID వస్తుంది.",
    trackAsk: "మీ Ticket ID పంపండి: TKT-XXXXXXXX",
    how: "Steps: Register/Login → Complaint → Ticket ID → Track Status.",
    dept: "Departments: Road, Water, Electricity(EB), Sanitation, Streetlight, Drainage."
  }
};

// ✅ PUBLIC chatbot (no auth) so it won't 401
router.post("/", async (req, res) => {
  try {
    const { message, lang = "en" } = req.body;
    const L = detectLangUI(lang);
    const m = (message || "").toLowerCase();

    if (m.includes("raise")) return res.json({ reply: RESP[L].raise });
    if (m.includes("how")) return res.json({ reply: RESP[L].how });
    if (m.includes("department") || m.includes("dept")) return res.json({ reply: RESP[L].dept });
    if (m.includes("track")) return res.json({ reply: RESP[L].trackAsk });

    // ✅ Ticket id detection
    const match = (message || "").toUpperCase().match(/TKT-[A-Z0-9]{8}/);
    if (match) {
      const ticketId = match[0];
      const c = await Complaint.findOne({ ticketId }).select("ticketId status priority category");
      if (!c) return res.json({ reply: `Ticket not found: ${ticketId}` });
      return res.json({ reply: `${c.ticketId} status: ${c.status} (Priority: ${c.priority}, Category: ${c.category})` });
    }

    return res.json({ reply: RESP[L].hi });
  } catch (e) {
    return res.status(500).json({ message: "Chat service error" });
  }
});

// ✅ PUBLIC status endpoint (safe fields only)
router.get("/status/:ticketId", async (req, res) => {
  try {
    const ticketId = (req.params.ticketId || "").toUpperCase();
    const c = await Complaint.findOne({ ticketId }).select("ticketId status priority category");
    if (!c) return res.status(404).json({ message: "Ticket not found" });

    res.json({
      ticketId: c.ticketId,
      status: c.status,
      priority: c.priority,
      category: c.category
    });
  } catch (e) {
    return res.status(500).json({ message: "Chat service error" });
  }
});

export default router;