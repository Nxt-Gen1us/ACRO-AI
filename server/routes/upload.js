import { Router } from "express";
import multer from "multer";
import path from "path";
import { pool } from "../db.js";

const router = Router();

const storage = multer.memoryStorage(); // keep in memory for proxying to FastAPI
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx", ".txt"];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// POST /api/upload — proxy to FastAPI parser
router.post("/", upload.single("resume"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No valid file uploaded (pdf, docx, txt only)" });

  try {
    // Forward to FastAPI Phase 1 parser
    const FormData = (await import("form-data")).default;
    const fetch = (await import("node-fetch")).default;

    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename:    req.file.originalname,
      contentType: req.file.mimetype,
    });

    const aiResponse = await fetch("http://localhost:8000/api/v1/parse", {
      method: "POST",
      body:   form,
      headers: form.getHeaders(),
    });

    if (!aiResponse.ok) {
      const err = await aiResponse.json();
      return res.status(aiResponse.status).json({ error: err.detail || "AI parsing failed" });
    }

    const result = await aiResponse.json();

    // Also log the upload in uploaded_resumes table
    await pool.query(
      `INSERT INTO uploaded_resumes (candidate_id, file_name, file_path, file_type, file_size_kb, parse_status)
       VALUES ($1, $2, $3, $4, $5, 'completed')`,
      [
        result.candidate_id,
        req.file.originalname,
        `memory/${req.file.originalname}`,
        path.extname(req.file.originalname),
        Math.round(req.file.size / 1024),
      ]
    );

    res.status(201).json(result);
  } catch (err) {
    // If FastAPI is not running, fall back to basic DB insert
    console.warn("FastAPI not available, using fallback:", err.message);
    res.status(503).json({
      error: "AI parser service unavailable. Make sure FastAPI is running on port 8000.",
      hint:  "Run: cd ai-backend && python -m uvicorn main:app --reload --port 8000"
    });
  }
});

// GET /api/upload — list all uploaded resumes
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM uploaded_resumes ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
