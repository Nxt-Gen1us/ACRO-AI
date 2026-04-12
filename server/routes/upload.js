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

    console.log(`[UPLOAD] Forwarding ${req.file.originalname} (${req.file.size} bytes) to AI backend...`);

    // Add timeout of 120 seconds for AI backend (parsing can take time)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log("[UPLOAD] Request timeout - aborting");
      controller.abort();
    }, 120000);

    let aiResponse;
    try {
      aiResponse = await fetch("http://localhost:8000/api/v1/parse", {
        method: "POST",
        body:   form,
        headers: form.getHeaders(),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      console.error("[UPLOAD] Fetch error:", fetchErr.message);
      throw fetchErr;
    }

    clearTimeout(timeoutId);
    console.log(`[UPLOAD] AI response status: ${aiResponse.status}`);

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error(`[UPLOAD] AI error (${aiResponse.status}):`, errText.substring(0, 500));
      return res.status(aiResponse.status).json({ 
        error: `AI parsing failed with status ${aiResponse.status}`,
        detail: errText.substring(0, 200)
      });
    }

    const result = await aiResponse.json();
    console.log("[UPLOAD] AI parsing succeeded:", result.candidate_id);

    // Also log the upload in uploaded_resumes table
    try {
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
      console.log("[UPLOAD] Database entry created for", result.candidate_id);
    } catch (dbErr) {
      console.warn("[UPLOAD] DB insert failed (non-critical):", dbErr.message);
      // Non-fatal - still return the result
    }

    res.status(201).json(result);
  } catch (err) {
    console.error("[UPLOAD] Error:", err.message);
    if (err.name === 'AbortError') {
      return res.status(504).json({
        error: "AI parser request timed out after 120 seconds",
        hint:  "The AI backend is taking too long. Make sure FastAPI is running and responsive on port 8000"
      });
    }
    res.status(503).json({
      error: "AI parser service unavailable",
      message: err.message,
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
