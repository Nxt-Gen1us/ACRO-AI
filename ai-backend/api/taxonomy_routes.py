"""
Agent 2 API Routes — Skill Taxonomy & Normalization
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from db.postgres import engine
from agents.taxonomy_agent import normalize_candidate_skills, normalize_skill, load_taxonomy

router = APIRouter()


def _get_taxonomy_from_db() -> list[dict]:
    """Fetch all skills from skill_taxonomy table."""
    with engine.connect() as conn:
        rows = conn.execute(text("SELECT id, skill_name, category, aliases FROM skill_taxonomy ORDER BY id")).fetchall()
    return [{"id": r.id, "skill_name": r.skill_name, "category": r.category or "", "aliases": r.aliases or []} for r in rows]


def _get_candidate_skills(candidate_id: str) -> list[str]:
    """Fetch raw skills for a candidate."""
    with engine.connect() as conn:
        rows = conn.execute(
            text("SELECT raw_skill FROM candidate_skills WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()
    return [r.raw_skill for r in rows]


def _save_normalized_skills(candidate_id: str, result: dict):
    """Update candidate_skills with normalized values and save to normalized_skills table."""
    with engine.connect() as conn:
        # Update each skill's normalized_skill and skill_type
        for n in result["normalized"]:
            conn.execute(text("""
                UPDATE candidate_skills
                SET normalized_skill = :norm, updated_at = CURRENT_TIMESTAMP
                WHERE candidate_id = :cid AND raw_skill = :raw
            """), {"norm": n["normalized"], "cid": candidate_id, "raw": n["raw"]})

            # Upsert into normalized_skills table
            conn.execute(text("""
                INSERT INTO normalized_skills (raw_skill, confidence)
                VALUES (:raw, :conf)
                ON CONFLICT (raw_skill) DO UPDATE
                  SET confidence = EXCLUDED.confidence, updated_at = CURRENT_TIMESTAMP
            """), {"raw": n["raw"], "conf": n["confidence"]})

        # Insert inferred skills as new candidate_skills entries
        for inf in result["inferred"]:
            conn.execute(text("""
                INSERT INTO candidate_skills (candidate_id, raw_skill, normalized_skill, skill_type)
                VALUES (:cid, :skill, :skill, 'domain')
                ON CONFLICT DO NOTHING
            """), {"cid": candidate_id, "skill": inf["skill"]})

        conn.commit()


# ── Endpoints ─────────────────────────────────────────────────────────────────

class SkillRequest(BaseModel):
    skill: str

@router.post("/normalize/skill")
def normalize_single_skill(req: SkillRequest):
    """Normalize a single raw skill string — useful for testing."""
    taxonomy = _get_taxonomy_from_db()
    load_taxonomy(taxonomy)
    result = normalize_skill(req.skill)
    return result


@router.post("/normalize/batch/all")
def normalize_all_candidates():
    """
    Run Agent 2 on ALL candidates in the database.
    """
    taxonomy = _get_taxonomy_from_db()
    with engine.connect() as conn:
        candidates = conn.execute(text("SELECT id FROM candidates")).fetchall()
    results = []
    for c in candidates:
        cid = str(c.id)
        raw_skills = _get_candidate_skills(cid)
        if not raw_skills:
            continue
        result = normalize_candidate_skills(cid, raw_skills, taxonomy)
        _save_normalized_skills(cid, result)
        results.append({"candidate_id": cid, "stats": result["stats"]})
    return {"success": True, "processed": len(results), "results": results}


@router.post("/normalize/{candidate_id}")
def normalize_candidate(candidate_id: str):
    """Run Agent 2 on a specific candidate."""
    raw_skills = _get_candidate_skills(candidate_id)
    if not raw_skills:
        raise HTTPException(status_code=404, detail="No skills found for this candidate.")
    taxonomy = _get_taxonomy_from_db()
    result = normalize_candidate_skills(candidate_id, raw_skills, taxonomy)
    _save_normalized_skills(candidate_id, result)
    return {"success": True, "candidate_id": candidate_id, "result": result}


@router.get("/taxonomy")
def get_taxonomy():
    """Browse the full skill taxonomy grouped by category."""
    taxonomy = _get_taxonomy_from_db()
    grouped: dict = {}
    for s in taxonomy:
        cat = s["category"] or "Other"
        grouped.setdefault(cat, []).append(s["skill_name"])
    return {"total": len(taxonomy), "categories": grouped}


@router.post("/taxonomy/load")
def load_taxonomy_endpoint():
    """Load taxonomy into ChromaDB vector store."""
    taxonomy = _get_taxonomy_from_db()
    count = load_taxonomy(taxonomy)
    return {"success": True, "loaded": count}
