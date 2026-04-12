import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET all candidates (with their top skills)
router.get("/", async (req, res) => {
  try {
    const { job_role } = req.query;
    let query = `
      SELECT
        c.id, c.full_name AS name, c.email, c.phone, c.location, c.summary, c.job_role,
        COALESCE(
          json_agg(cs.normalized_skill ORDER BY cs.years_experience DESC) FILTER (WHERE cs.id IS NOT NULL),
          '[]'
        ) AS "topSkills"
      FROM candidates c
      LEFT JOIN candidate_skills cs ON cs.candidate_id = c.id
    `;
    
    const params = [];
    if (job_role) {
      query += ` WHERE c.job_role = $1`;
      params.push(job_role);
    }
    
    query += ` GROUP BY c.id ORDER BY c.created_at DESC`;
    
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET unique job roles
router.get("/job-roles", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT DISTINCT job_role, COUNT(*) as count
      FROM candidates
      WHERE job_role IS NOT NULL
      GROUP BY job_role
      ORDER BY count DESC, job_role ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single candidate with full profile
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const candidate = await pool.query("SELECT * FROM candidates WHERE id = $1", [id]);
    if (!candidate.rows.length) return res.status(404).json({ error: "Not found" });

    const [skills, experience, education, projects, certifications, publications] = await Promise.all([
      pool.query("SELECT * FROM candidate_skills WHERE candidate_id = $1", [id]),
      pool.query("SELECT * FROM candidate_experience WHERE candidate_id = $1 ORDER BY start_date DESC", [id]),
      pool.query("SELECT * FROM candidate_education WHERE candidate_id = $1 ORDER BY graduation_year DESC", [id]),
      pool.query("SELECT * FROM candidate_projects WHERE candidate_id = $1", [id]),
      pool.query("SELECT * FROM candidate_certifications WHERE candidate_id = $1", [id]),
      pool.query("SELECT * FROM candidate_publications WHERE candidate_id = $1", [id]),
    ]);

    res.json({
      ...candidate.rows[0],
      skills: skills.rows,
      experience: experience.rows,
      education: education.rows,
      projects: projects.rows,
      certifications: certifications.rows,
      publications: publications.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create candidate
router.post("/", async (req, res) => {
  const { full_name, email, phone, location, summary, job_role } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO candidates (full_name, email, phone, location, summary, job_role)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [full_name, email, phone, location, summary, job_role || 'Software Developer']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
