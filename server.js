// server.js
import dotenv from "dotenv";
dotenv.config(); // MUST be at the top

import express from "express";
import scheduleRouter from "./routes/schedule.js";

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

// --- Routes ---
app.use("/api/schedule", scheduleRouter);

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`✅ Appointment scheduler running at http://localhost:${PORT}`);
});
