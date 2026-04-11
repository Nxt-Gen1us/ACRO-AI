import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET all matches
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT cm.*, c.full_name, j.title AS job_title, j.company
      FROM candidate_matches cm
      JOIN candidates c ON c.id = cm.candidate_id
      JOIN job_descriptions j ON j.id = cm.job_id
      ORDER BY cm.match_score DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET matches for a specific candidate
router.get("/candidate/:candidateId", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT cm.*, j.title, j.company, j.required_skills, j.preferred_skills
      FROM candidate_matches cm
      JOIN job_descriptions j ON j.id = cm.job_id
      WHERE cm.candidate_id = $1
      ORDER BY cm.match_score DESC
    `, [req.params.candidateId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
