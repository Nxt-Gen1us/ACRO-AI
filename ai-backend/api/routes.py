"""
Phase 1 API Routes
POST /api/v1/parse        — single resume upload
GET  /api/v1/parse/{id}   — get parsed result by candidate ID
GET  /api/v1/health       — health check
"""

import json
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from agents.parser_agent import parse_resume
from db.postgres import save_candidate, get_db, engine
from sqlalchemy import text

router = APIRouter()

ALLOWED_TYPES = {"pdf", "docx", "doc", "txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.get("/health")
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "db": "connected", "phase": "1 - Resume Parser"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "error", "db": str(e)})


@router.post("/parse")
async def parse_single_resume(file: UploadFile = File(...)):
    """
    Upload a resume (PDF, DOCX, TXT).
    Returns structured parsed data and saves to PostgreSQL.
    """
    # Validate file type
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '.{ext}'. Allowed: {', '.join(ALLOWED_TYPES)}"
        )

    # Read file
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max size is 10MB.")
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Parse
    try:
        # Use deterministic (regex) mode for fast response
        # AI extraction is done asynchronously in background if needed
        import os
        original_provider = os.getenv("AI_PROVIDER")
        os.environ["AI_PROVIDER"] = "deterministic"  # Fast mode by default
        
        parsed = parse_resume(file_bytes, file.filename)
        
        # Restore original provider setting
        if original_provider:
            os.environ["AI_PROVIDER"] = original_provider
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Parsing failed: {str(e)}")

    # Save to DB
    try:
        candidate_id = save_candidate(parsed)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB save failed: {str(e)}")

    # Run Agent 2 — normalize skills in background
    try:
        from api.taxonomy_routes import _get_taxonomy_from_db, _save_normalized_skills
        from agents.taxonomy_agent import normalize_candidate_skills
        taxonomy = _get_taxonomy_from_db()
        raw_skills = [s for s in parsed.get("skills", []) if s and s.strip()]
        if raw_skills and taxonomy:
            norm_result = normalize_candidate_skills(candidate_id, raw_skills, taxonomy)
            _save_normalized_skills(candidate_id, norm_result)
            parsed["_agent2"] = norm_result["stats"]
    except Exception as e:
        parsed["_agent2_warning"] = f"Skill normalization skipped: {str(e)}"

    return {
        "success":      True,
        "candidate_id": candidate_id,
        "filename":     file.filename,
        "parsed":       parsed,
    }


@router.post("/parse/batch")
async def parse_batch(files: list[UploadFile] = File(...)):
    """
    Batch upload up to 50 resumes at once.
    Returns per-file results with success/failure per file.
    """
    if len(files) > 50:
        raise HTTPException(status_code=400, detail="Max 50 files per batch.")

    results = []
    for file in files:
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in ALLOWED_TYPES:
            results.append({"filename": file.filename, "success": False, "error": f"Unsupported type .{ext}"})
            continue

        file_bytes = await file.read()
        if len(file_bytes) == 0:
            results.append({"filename": file.filename, "success": False, "error": "Empty file"})
            continue
        if len(file_bytes) > MAX_FILE_SIZE:
            results.append({"filename": file.filename, "success": False, "error": "File too large (max 10MB)"})
            continue

        try:
            parsed = parse_resume(file_bytes, file.filename)
            candidate_id = save_candidate(parsed)
            results.append({
                "filename":     file.filename,
                "success":      True,
                "candidate_id": candidate_id,
                "parsed":       parsed,          # full parsed data for UI
                "name":         parsed.get("name", "Unknown"),
                "email":        parsed.get("email", ""),
                "skills_count": len(parsed.get("skills", [])),
                "warning":      parsed.get("_warning"),
            })
        except Exception as e:
            results.append({"filename": file.filename, "success": False, "error": str(e)})

    total = len(results)
    succeeded = sum(1 for r in results if r["success"])
    return {
        "total":     total,
        "succeeded": succeeded,
        "failed":    total - succeeded,
        "results":   results,
    }


@router.post("/process/orchestrated")
async def process_orchestrated(files: list[UploadFile] = File(...), job_ids: str = ""):
    """
    Full orchestrated pipeline: Upload → Agent 1 → Agent 2 → Agent 3
    Runs all 3 agents sequentially for each resume.
    Returns complete results with parsing, normalization, and matching data.
    
    Query params:
    - job_ids: comma-separated job IDs to match against (optional)
    """
    if len(files) > 50:
        raise HTTPException(status_code=400, detail="Max 50 files per batch.")

    # Parse job IDs
    job_id_list = [j.strip() for j in job_ids.split(",") if j.strip()] if job_ids else []
    
    # Get jobs from DB
    jobs = []
    if job_id_list:
        with engine.connect() as conn:
            for jid in job_id_list:
                job = conn.execute(text("SELECT * FROM job_descriptions WHERE id = :id"), {"id": jid}).fetchone()
                if job:
                    jobs.append({
                        "id": str(job.id),
                        "title": job.title,
                        "company": job.company,
                        "required_skills": job.required_skills if isinstance(job.required_skills, list) else json.loads(job.required_skills or "[]"),
                        "preferred_skills": job.preferred_skills if isinstance(job.preferred_skills, list) else json.loads(job.preferred_skills or "[]"),
                    })
    
    # Get taxonomy for Agent 2
    from api.taxonomy_routes import _get_taxonomy_from_db
    taxonomy = _get_taxonomy_from_db()
    
    # Prepare file data for orchestrator
    file_data = []
    for file in files:
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in ALLOWED_TYPES:
            continue
        file_bytes = await file.read()
        if len(file_bytes) > 0 and len(file_bytes) <= MAX_FILE_SIZE:
            file_data.append({"bytes": file_bytes, "filename": file.filename})
    
    if not file_data:
        raise HTTPException(status_code=400, detail="No valid files to process")
    
    # Run orchestrator
    from agents.orchestrator import run_batch_pipeline
    result = run_batch_pipeline(
        files=file_data,
        taxonomy_skills=taxonomy,
        jobs=jobs,
        threshold=0.65,
        max_workers=3,
    )
    
    return result
def get_parsed_candidate(candidate_id: str, db: Session = Depends(get_db)):
    """Retrieve full parsed profile for a candidate by ID."""
    with engine.connect() as conn:
        candidate = conn.execute(
            text("SELECT * FROM candidates WHERE id = :id"),
            {"id": candidate_id}
        ).fetchone()

        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")

        skills = conn.execute(
            text("SELECT raw_skill, normalized_skill, skill_type, years_experience FROM candidate_skills WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()

        experience = conn.execute(
            text("SELECT company_name, role, start_date, end_date, responsibilities FROM candidate_experience WHERE candidate_id = :id ORDER BY start_date DESC"),
            {"id": candidate_id}
        ).fetchall()

        education = conn.execute(
            text("SELECT institution, degree, field_of_study, graduation_year FROM candidate_education WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()

        projects = conn.execute(
            text("SELECT title, description, technologies_used FROM candidate_projects WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()

        certifications = conn.execute(
            text("SELECT name, issuing_org FROM candidate_certifications WHERE candidate_id = :id"),
            {"id": candidate_id}
        ).fetchall()

    return {
        "id":             candidate_id,
        "full_name":      candidate.full_name,
        "email":          candidate.email,
        "phone":          candidate.phone,
        "location":       candidate.location,
        "summary":        candidate.summary,
        "skills":         [dict(r._mapping) for r in skills],
        "experience":     [dict(r._mapping) for r in experience],
        "education":      [dict(r._mapping) for r in education],
        "projects":       [dict(r._mapping) for r in projects],
        "certifications": [dict(r._mapping) for r in certifications],
    }


@router.get("/candidates")
def list_candidates():
    """List all candidates with their top skills."""
    with engine.connect() as conn:
        rows = conn.execute(text("""
            SELECT c.id, c.full_name, c.email, c.location,
                   array_agg(cs.normalized_skill) FILTER (WHERE cs.id IS NOT NULL) AS skills
            FROM candidates c
            LEFT JOIN candidate_skills cs ON cs.candidate_id = c.id
            GROUP BY c.id
            ORDER BY c.created_at DESC
        """)).fetchall()
    return [dict(r._mapping) for r in rows]
