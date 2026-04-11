import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET full skill taxonomy
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM skill_taxonomy ORDER BY category, skill_name"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
