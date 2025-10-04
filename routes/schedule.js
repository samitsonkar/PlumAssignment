import express from "express";
import multer from "multer";
import { extractFromImage, extractFromText } from "../services/ocrService.js";
import { format, addDays } from "date-fns";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// --- Helper to normalize relative dates ---
function normalizeDate(dateStr) {
  if (!dateStr) return null;

  const today = new Date();
  const lower = dateStr.toLowerCase().trim();

  if (lower.includes("next friday")) {
    const day = 5; // Friday = 5 (Sunday = 0)
    const diff = (day + 7 - today.getDay()) % 7 || 7;
    return format(addDays(today, diff), "yyyy-MM-dd");
  }

  if (lower.includes("friday")) {
    const day = 5;
    const diff = (day + 7 - today.getDay()) % 7;
    return format(addDays(today, diff), "yyyy-MM-dd");
  }

  // Try parsing if already in YYYY-MM-DD or other recognizable format
  const parsed = new Date(dateStr);
  if (!isNaN(parsed)) return format(parsed, "yyyy-MM-dd");

  return null; // fallback
}

// --- API Route ---
router.post("/", upload.single("appointmentImage"), async (req, res) => {
  try {
    let extracted = null;

    // --- Handle input ---
    if (req.file) {
      extracted = await extractFromImage(req.file.buffer);
    } else if (req.body && req.body.text) {
      extracted = await extractFromText(req.body.text);
    } else {
      return res.status(400).json({
        status: "error",
        message: "No input provided. Please upload an image or text.",
      });
    }

    // --- Parse JSON safely ---
    let appointment;
    try {
      appointment = JSON.parse(extracted);
    } catch (err) {
      console.error("[Parser Error]", err);
      return res.status(200).json({
        status: "needs_clarification",
        message: "AI could not parse the appointment properly.",
        raw_output: extracted,
      });
    }

    // --- Normalize date ---
    const appt = appointment?.appointment || {};
    appt.date = normalizeDate(appt.date);

    // --- Fill missing fields deterministically ---
    if (!appt.department) appt.department = "Unknown";
    if (!appt.time) appt.time = null;
    if (!appt.tz) appt.tz = "Asia/Kolkata";

    // --- Final guardrails ---
    if (!appt.department || !appt.date || !appt.time) {
      return res.status(200).json({
        status: "needs_clarification",
        message: "Ambiguous date/time or department",
        raw_output: extracted,
      });
    }

    // --- Return structured response ---
    return res.status(200).json({
      status: "ok",
      appointment: appt,
    });
  } catch (error) {
    console.error("❌ An error occurred:", error);
    res.status(500).json({ status: "error", message: "Internal server error." });
  }
});

export default router;
