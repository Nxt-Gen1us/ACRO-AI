import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

import candidatesRouter from "./routes/candidates.js";
import jobsRouter from "./routes/jobs.js";
import matchesRouter from "./routes/matches.js";
import taxonomyRouter from "./routes/taxonomy.js";
import uploadRouter from "./routes/upload.js";

dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 3001;

app.use(cors({ origin: ["http://localhost:8080", "http://localhost:8081", "http://10.176.109.151:8081"] }));
app.use(express.json());

// Health check + DB connectivity test
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: "disconnected", message: err.message });
  }
});

app.use("/api/candidates", candidatesRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/matches", matchesRouter);
app.use("/api/taxonomy", taxonomyRouter);
app.use("/api/upload", uploadRouter);

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
