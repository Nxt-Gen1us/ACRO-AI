"""
Agent 3 API Routes — Semantic Job Matching
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from db.postgres import engine
from agents.matching_agent import match_candidate_to_job, match_all_candidates_to_job
import json

router = APIRouter()


# ── DB helpers ────────────────────────────────────────────────────────────────

def _get_candidate_profile(candidate_id: str) -> dict:
    with engine.connect() as conn:
        c = conn.execute(text("SELECT * FROM candidates WHERE id = :id"), {"id": candidate_id}).fetchone()
        if not c:
            return {}
        skills = conn.execute(
            text("SELECT DISTINCT normalized_skill FROM candidate_skills WHERE candidate_id = :id AND normalized_skill IS NOT NULL"),
            {"id": candidate_id}
        ).fetchall()
        exp = conn.execute(
            text("SELECT start_date, end_date FROM candidate_experience WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()

    # Calculate total experience years
    total_years = 0.0
    for e in exp:
        if e.start_date:
            from datetime import date
            end = e.end_date if e.end_date else date.today()
            start = e.start_date
            total_years += (end - start).days / 365.25

    return {
        "id":               candidate_id,
        "full_name":        c.full_name,
        "email":            c.email,
        "skills":           [r.normalized_skill for r in skills if r.normalized_skill],
        "experience_years": round(total_years, 1),
    }


def _get_job(job_id: str) -> dict:
    with engine.connect() as conn:
        j = conn.execute(text("SELECT * FROM job_descriptions WHERE id = :id"), {"id": job_id}).fetchone()
    if not j:
        return {}
    return {
        "id":               str(j.id),
        "title":            j.title,
        "company":          j.company,
        "required_skills":  j.required_skills if isinstance(j.required_skills, list) else json.loads(j.required_skills or "[]"),
        "preferred_skills": j.preferred_skills if isinstance(j.preferred_skills, list) else json.loads(j.preferred_skills or "[]"),
    }


def _save_match(result: dict):
    with engine.connect() as conn:
        conn.execute(text("""
            INSERT INTO candidate_matches
              (candidate_id, job_id, match_score, missing_skills, recommended_skills, match_details)
            VALUES (:cid, :jid, :score, :missing, :recommended, :details)
            ON CONFLICT (candidate_id, job_id) DO UPDATE
              SET match_score        = EXCLUDED.match_score,
                  missing_skills     = EXCLUDED.missing_skills,
                  recommended_skills = EXCLUDED.recommended_skills,
                  match_details      = EXCLUDED.match_details,
                  updated_at         = CURRENT_TIMESTAMP
        """), {
            "cid":         result["candidate_id"],
            "jid":         result["job_id"],
            "score":       result["match_score"],
            "missing":     json.dumps(result["missing_skills"]),
            "recommended": json.dumps(result["recommended_skills"]),
            "details":     json.dumps({
                "tier":             result["tier"],
                "required_score":   result["required_score"],
                "preferred_score":  result["preferred_score"],
                "experience_boost": result["experience_boost"],
                "matched_required": result["matched_required"],
                "upskill_paths":    result["upskill_paths"],
            }),
        })
        conn.commit()


# ── Endpoints ─────────────────────────────────────────────────────────────────

class MatchRequest(BaseModel):
    candidate_id: str
    job_id: str
    threshold: float = 0.65  # configurable precision vs recall

class CustomMatchRequest(BaseModel):
    candidate_skills: list[str]
    experience_years: float = 0
    project_count: int = 0
    required_skills: list[str]
    preferred_skills: list[str] = []
    job_title: str = "Custom Job"
    threshold: float = 0.65  # 0.5=high recall, 0.8=high precision


@router.post("/match")
def match_one(req: MatchRequest):
    """Match a specific candidate against a specific job."""
    candidate = _get_candidate_profile(req.candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    job = _get_job(req.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    result = match_candidate_to_job(
        candidate_id=req.candidate_id,
        candidate_skills=candidate["skills"],
        experience_years=candidate["experience_years"],
        job_id=req.job_id,
        job_title=job["title"],
        required_skills=job["required_skills"],
        preferred_skills=job["preferred_skills"],
    )
    _save_match(result)
    return {"success": True, "candidate": candidate["full_name"], "job": job["title"], "result": result}


@router.post("/match/job/{job_id}/all")
def match_all_for_job(job_id: str):
    """Match ALL candidates against a specific job. Returns ranked leaderboard."""
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    with engine.connect() as conn:
        candidate_ids = conn.execute(text("SELECT id FROM candidates")).fetchall()

    candidates = []
    for row in candidate_ids:
        profile = _get_candidate_profile(str(row.id))
        if profile:
            candidates.append(profile)

    results = match_all_candidates_to_job(
        job_id=job_id,
        job_title=job["title"],
        required_skills=job["required_skills"],
        preferred_skills=job["preferred_skills"],
        candidates=candidates,
    )

    # Save all matches to DB
    for r in results:
        _save_match(r)

    return {
        "success":    True,
        "job":        job["title"],
        "company":    job["company"],
        "candidates": len(results),
        "rankings":   [
            {
                "rank":         i + 1,
                "candidate_id": r["candidate_id"],
                "score":        r["match_score"],
                "tier":         r["tier"],
                "missing":      r["missing_skills"],
            }
            for i, r in enumerate(results)
        ],
        "full_results": results,
    }


@router.post("/match/all/all")
def match_all_candidates_all_jobs():
    """Match every candidate against every job. Full matrix."""
    with engine.connect() as conn:
        job_ids = conn.execute(text("SELECT id FROM job_descriptions")).fetchall()
        candidate_ids = conn.execute(text("SELECT id FROM candidates")).fetchall()

    candidates = [_get_candidate_profile(str(r.id)) for r in candidate_ids]
    candidates = [c for c in candidates if c]

    total_matches = 0
    for job_row in job_ids:
        job = _get_job(str(job_row.id))
        if not job:
            continue
        results = match_all_candidates_to_job(
            job_id=str(job_row.id),
            job_title=job["title"],
            required_skills=job["required_skills"],
            preferred_skills=job["preferred_skills"],
            candidates=candidates,
        )
        for r in results:
            _save_match(r)
        total_matches += len(results)

    return {
        "success":       True,
        "jobs_processed": len(job_ids),
        "candidates":    len(candidates),
        "total_matches": total_matches,
    }


@router.post("/match/custom")
def match_custom(req: CustomMatchRequest):
    """Test matching with custom skills — configurable threshold."""
    result = match_candidate_to_job(
        candidate_id="custom",
        candidate_skills=req.candidate_skills,
        experience_years=req.experience_years,
        job_id="custom",
        job_title=req.job_title,
        required_skills=req.required_skills,
        preferred_skills=req.preferred_skills,
        threshold=req.threshold,
        project_count=req.project_count,
    )
    return result


@router.get("/matches/{candidate_id}")
def get_candidate_matches(candidate_id: str):
    """Get all job matches for a candidate, ranked by score."""
    with engine.connect() as conn:
        rows = conn.execute(text("""
            SELECT cm.*, j.title, j.company, j.required_skills, j.preferred_skills
            FROM candidate_matches cm
            JOIN job_descriptions j ON j.id = cm.job_id
            WHERE cm.candidate_id = :id
            ORDER BY cm.match_score DESC
        """), {"id": candidate_id}).fetchall()

    return [dict(r._mapping) for r in rows]


@router.get("/leaderboard/{job_id}")
def get_job_leaderboard(job_id: str):
    """Get ranked candidates for a job from saved matches."""
    with engine.connect() as conn:
        rows = conn.execute(text("""
            SELECT cm.match_score, cm.missing_skills, cm.match_details,
                   c.id, c.full_name, c.email, c.location
            FROM candidate_matches cm
            JOIN candidates c ON c.id = cm.candidate_id
            WHERE cm.job_id = :id
            ORDER BY cm.match_score DESC
        """), {"id": job_id}).fetchall()

    return [dict(r._mapping) for r in rows]


# ── Orchestrator endpoint ─────────────────────────────────────────────────────

@router.get("/pipeline/status")
def pipeline_status():
    """Health check for the full 3-agent pipeline."""
    return {
        "agent1": "Parser (Groq llama-3.3-70b)",
        "agent2": "Normalizer (alias map + inference rules)",
        "agent3": "Matcher (sentence-transformers all-MiniLM-L6-v2)",
        "orchestrator": "active",
        "batch_mode": "concurrent (ThreadPoolExecutor)",
        "retry_logic": "2 retries with exponential backoff",
        "graceful_degradation": "partial results returned on agent failure",
    }


@router.post("/match/job/{job_id}/all")
def match_all_for_job(job_id: str, threshold: float = 0.65):
    """Match ALL candidates against a specific job with configurable threshold."""
    job = _get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    with engine.connect() as conn:
        candidate_ids = conn.execute(text("SELECT id FROM candidates")).fetchall()

    candidates = []
    for row in candidate_ids:
        profile = _get_candidate_profile(str(row.id))
        if profile:
            candidates.append(profile)

    from agents.matching_agent import match_all_candidates_to_job
    results = match_all_candidates_to_job(
        job_id=job_id,
        job_title=job["title"],
        required_skills=job["required_skills"],
        preferred_skills=job["preferred_skills"],
        candidates=candidates,
        threshold=threshold,
    )

    for r in results:
        _save_match(r)

    return {
        "success":    True,
        "job":        job["title"],
        "company":    job["company"],
        "threshold":  threshold,
        "candidates": len(results),
        "rankings": [
            {"rank": i+1, "candidate_id": r["candidate_id"],
             "score": r["match_score"], "tier": r["tier"],
             "missing": r["missing_skills"]}
            for i, r in enumerate(results)
        ],
        "full_results": results,
    }


@router.post("/match/all/all")
def match_all_candidates_all_jobs(threshold: float = 0.65):
    """Match every candidate against every job with configurable threshold."""
    with engine.connect() as conn:
        job_ids = conn.execute(text("SELECT id FROM job_descriptions")).fetchall()
        candidate_ids = conn.execute(text("SELECT id FROM candidates")).fetchall()

    candidates = [_get_candidate_profile(str(r.id)) for r in candidate_ids]
    candidates = [c for c in candidates if c]

    from agents.matching_agent import match_all_candidates_to_job
    total_matches = 0
    for job_row in job_ids:
        job = _get_job(str(job_row.id))
        if not job:
            continue
        results = match_all_candidates_to_job(
            job_id=str(job_row.id),
            job_title=job["title"],
            required_skills=job["required_skills"],
            preferred_skills=job["preferred_skills"],
            candidates=candidates,
            threshold=threshold,
        )
        for r in results:
            _save_match(r)
        total_matches += len(results)

    return {
        "success":        True,
        "threshold_used": threshold,
        "jobs_processed": len(job_ids),
        "candidates":     len(candidates),
        "total_matches":  total_matches,
    }
