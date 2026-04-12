import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET all jobs
router.get("/", async (req, res) => {
  try {
    const { job_role } = req.query;
    let query = "SELECT * FROM job_descriptions";
    const params = [];
    
    if (job_role) {
      query += " WHERE job_role = $1";
      params.push(job_role);
    }
    
    query += " ORDER BY created_at DESC";
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single job with matched candidates
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const job = await pool.query("SELECT * FROM job_descriptions WHERE id = $1", [id]);
    if (!job.rows.length) return res.status(404).json({ error: "Not found" });

    const matches = await pool.query(`
      SELECT cm.*, c.full_name, c.email, c.location
      FROM candidate_matches cm
      JOIN candidates c ON c.id = cm.candidate_id
      WHERE cm.job_id = $1
      ORDER BY cm.match_score DESC
    `, [id]);

    res.json({ ...job.rows[0], matches: matches.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create job
router.post("/", async (req, res) => {
  const { title, company, description, required_skills, preferred_skills, location, employment_type, job_role } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO job_descriptions (title, company, description, required_skills, preferred_skills, location, employment_type, job_role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, company, description, JSON.stringify(required_skills), JSON.stringify(preferred_skills), location, employment_type, job_role || 'Software Developer']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET unique job roles from jobs
router.get("/job-roles", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT DISTINCT job_role, COUNT(*) as count
      FROM job_descriptions
      WHERE job_role IS NOT NULL
      GROUP BY job_role
      ORDER BY count DESC, job_role ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
