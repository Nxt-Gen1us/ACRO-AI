"""
Orchestrator API — Full 3-agent pipeline endpoint
POST /api/v1/orchestrate/run  — single or batch, runs Agent1→2→3 in sequence
POST /api/v1/orchestrate/batch — batch upload (alias)
POST /api/v1/orchestrate/zip — upload ZIP file with multiple resumes
GET  /api/v1/orchestrate/jobs — list all jobs in DB for matching dropdown
"""

import json
import uuid
import time
import zipfile
import io
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from pydantic import BaseModel
from sqlalchemy import text
from db.postgres import engine

router = APIRouter()

ALLOWED = {"pdf", "docx", "doc", "txt"}
MAX_SIZE = 10 * 1024 * 1024
MAX_ZIP_SIZE = 100 * 1024 * 1024  # 100MB for ZIP files


def _get_all_jobs():
    with engine.connect() as conn:
        rows = conn.execute(text("SELECT id, title, company, required_skills, preferred_skills, job_role FROM job_descriptions")).fetchall()
    result = []
    for r in rows:
        req = r.required_skills if isinstance(r.required_skills, list) else json.loads(r.required_skills or "[]")
        pref = r.preferred_skills if isinstance(r.preferred_skills, list) else json.loads(r.preferred_skills or "[]")
        result.append({
            "id": str(r.id), 
            "title": r.title, 
            "company": r.company, 
            "required_skills": req, 
            "preferred_skills": pref,
            "job_role": r.job_role or "Software Developer"
        })
    return result


def _get_taxonomy():
    with engine.connect() as conn:
        rows = conn.execute(text("SELECT id, skill_name, category, aliases FROM skill_taxonomy")).fetchall()
    return [{"id": r.id, "skill_name": r.skill_name, "category": r.category or "", "aliases": r.aliases or []} for r in rows]


@router.get("/jobs")
def list_jobs():
    return _get_all_jobs()


@router.post("/run")
@router.post("/batch")  # alias so frontend /orchestrate/batch works
async def run_orchestrated_pipeline(
    files: list[UploadFile] = File(...),
    job_id: str = None,
    threshold: float = 0.65,
):
    """
    Full 3-agent pipeline:
    1. Agent 1: Parse each resume (Groq LLM)
    2. Agent 2: Normalize skills (alias map + inference)
    3. Agent 3: Match against selected job (semantic embeddings)

    Returns one result card per resume with all 3 agents' output.
    """
    if len(files) > 50:
        raise HTTPException(status_code=400, detail="Max 50 files per batch.")

    taxonomy = _get_taxonomy()
    jobs = _get_all_jobs()
    selected_job = next((j for j in jobs if j["id"] == job_id), jobs[0] if jobs else None)

    from agents.parser_agent import parse_resume
    from db.postgres import save_candidate
    from agents.taxonomy_agent import normalize_candidate_skills, ALIASES, infer_skills
    from api.taxonomy_routes import _save_normalized_skills
    from agents.matching_agent import match_candidate_to_job
    from api.matching_routes import _save_match, _get_candidate_profile

    results = []
    pipeline_start = time.time()

    for file in files:
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in ALLOWED:
            results.append({
                "filename": file.filename,
                "status": "error",
                "error": f"Unsupported file type .{ext}",
                "agent1": None, "agent2": None, "agent3": None,
            })
            continue

        file_bytes = await file.read()
        if len(file_bytes) > MAX_SIZE:
            results.append({"filename": file.filename, "status": "error", "error": "File too large", "agent1": None, "agent2": None, "agent3": None})
            continue

        card = {
            "filename": file.filename,
            "status": "processing",
            "agent1": None,
            "agent2": None,
            "agent3": None,
            "trace": [],
        }

        # ── Agent 1: Parse ────────────────────────────────────────────────────
        t1 = time.time()
        try:
            parsed = parse_resume(file_bytes, file.filename)
            
            # Override job_role with the job's role if available
            if selected_job and selected_job.get("job_role"):
                parsed["job_role"] = selected_job["job_role"]
            
            candidate_id = save_candidate(parsed)
            latency1 = round((time.time() - t1) * 1000)

            card["agent1"] = {
                "status": "success",
                "latency_ms": latency1,
                "candidate_id": candidate_id,
                "name": parsed.get("name", "Unknown"),
                "email": parsed.get("email", ""),
                "phone": parsed.get("phone", ""),
                "location": parsed.get("location", ""),
                "summary": parsed.get("summary", ""),
                "job_role": parsed.get("job_role", "Software Developer"),
                "skills_raw": parsed.get("skills", []),
                "experience": parsed.get("experience", []),
                "education": parsed.get("education", []),
                "projects": parsed.get("projects", []),
                "certifications": parsed.get("certifications", []),
                "warning": parsed.get("_warning"),
            }
            card["trace"].append({"agent": "Agent 1 — Parser", "status": "✓ success", "latency_ms": latency1,
                                   "detail": f"Extracted {len(parsed.get('skills',[]))} skills, {len(parsed.get('experience',[]))} jobs, {len(parsed.get('projects',[]))} projects"})
        except Exception as e:
            card["agent1"] = {"status": "failed", "error": str(e)}
            card["trace"].append({"agent": "Agent 1 — Parser", "status": "✗ failed", "latency_ms": round((time.time()-t1)*1000), "detail": str(e)})
            card["status"] = "partial"
            results.append(card)
            continue

        # ── Agent 2: Normalize ────────────────────────────────────────────────
        t2 = time.time()
        raw_skills = [s for s in parsed.get("skills", []) if s and s.strip()]
        try:
            norm_result = normalize_candidate_skills(candidate_id, raw_skills, taxonomy)
            _save_normalized_skills(candidate_id, norm_result)
            latency2 = round((time.time() - t2) * 1000)

            normalized_names = [n["normalized"] for n in norm_result["normalized"] if not n["is_new"]]
            inferred_names = [i["skill"] for i in norm_result["inferred"]]

            card["agent2"] = {
                "status": "success",
                "latency_ms": latency2,
                "normalized": norm_result["normalized"],
                "inferred": norm_result["inferred"],
                "new_skills": norm_result["new_skills"],
                "stats": norm_result["stats"],
            }
            card["trace"].append({"agent": "Agent 2 — Normalizer", "status": "✓ success", "latency_ms": latency2,
                                   "detail": f"Matched {norm_result['stats']['matched']}, inferred {norm_result['stats']['inferred']}, flagged {norm_result['stats']['new']} new"})
        except Exception as e:
            # Graceful degradation
            normalized_names = raw_skills
            inferred_names = []
            card["agent2"] = {"status": "degraded", "error": str(e), "normalized": [], "inferred": [], "new_skills": [], "stats": {}}
            card["trace"].append({"agent": "Agent 2 — Normalizer", "status": "⚠ degraded", "latency_ms": round((time.time()-t2)*1000), "detail": f"Using raw skills. {str(e)}"})

        # ── Agent 3: Match ────────────────────────────────────────────────────
        t3 = time.time()
        all_skills = normalized_names + inferred_names
        exp_years = len(parsed.get("experience", []))  # rough estimate
        project_count = len(parsed.get("projects", []))

        if selected_job:
            try:
                match = match_candidate_to_job(
                    candidate_id=candidate_id,
                    candidate_skills=all_skills,
                    experience_years=float(exp_years),
                    job_id=selected_job["id"],
                    job_title=selected_job["title"],
                    required_skills=selected_job["required_skills"],
                    preferred_skills=selected_job["preferred_skills"],
                    threshold=threshold,
                    project_count=project_count,
                )
                _save_match(match)
                latency3 = round((time.time() - t3) * 1000)

                card["agent3"] = {
                    "status": "success",
                    "latency_ms": latency3,
                    "job_title": selected_job["title"],
                    "job_company": selected_job["company"],
                    "match_score": match["match_score"],
                    "tier": match["tier"],
                    "required_score": match["required_score"],
                    "preferred_score": match["preferred_score"],
                    "experience_boost": match["experience_boost"],
                    "matched_required": match["matched_required"],
                    "matched_preferred": match["matched_preferred"],
                    "missing_skills": match["missing_skills"],
                    "upskill_paths": match["upskill_paths"],
                    "threshold_used": threshold,
                }
                card["trace"].append({"agent": "Agent 3 — Matcher", "status": "✓ success", "latency_ms": latency3,
                                       "detail": f"Score: {match['match_score']} | Tier: {match['tier']} | Missing: {len(match['missing_skills'])} skills"})
            except Exception as e:
                card["agent3"] = {"status": "failed", "error": str(e)}
                card["trace"].append({"agent": "Agent 3 — Matcher", "status": "✗ failed", "latency_ms": round((time.time()-t3)*1000), "detail": str(e)})
        else:
            card["agent3"] = {"status": "skipped", "detail": "No job selected"}
            card["trace"].append({"agent": "Agent 3 — Matcher", "status": "— skipped", "latency_ms": 0, "detail": "No job description provided"})

        card["status"] = "complete"
        results.append(card)

    # Sort by match score descending
    results.sort(key=lambda x: (x.get("agent3") or {}).get("match_score", 0), reverse=True)

    total_latency = round((time.time() - pipeline_start) * 1000)
    succeeded = sum(1 for r in results if r["status"] == "complete")

    return {
        "pipeline_id":     str(uuid.uuid4())[:8],
        "total":           len(results),
        "succeeded":       succeeded,
        "failed":          len(results) - succeeded,
        "total_latency_ms": total_latency,
        "job_matched_against": selected_job["title"] if selected_job else None,
        "threshold":       threshold,
        "results":         results,
    }


@router.post("/zip")
async def upload_zip_file(
    file: UploadFile = File(...),
    job_id: str = Form(None),
    threshold: float = Form(0.65),
):
    """
    Upload a ZIP file containing multiple resumes.
    Extracts all PDF, DOCX, DOC, and TXT files from the ZIP and processes them through the full pipeline.
    
    Max ZIP size: 100MB
    Supported resume formats inside ZIP: PDF, DOCX, DOC, TXT
    """
    # Validate ZIP file
    if not file.filename.lower().endswith('.zip'):
        raise HTTPException(status_code=400, detail="File must be a ZIP archive")
    
    # Read ZIP file
    zip_bytes = await file.read()
    if len(zip_bytes) > MAX_ZIP_SIZE:
        raise HTTPException(status_code=400, detail=f"ZIP file too large. Max size: {MAX_ZIP_SIZE // (1024*1024)}MB")
    
    # Extract files from ZIP
    extracted_files = []
    try:
        with zipfile.ZipFile(io.BytesIO(zip_bytes), 'r') as zip_ref:
            file_list = zip_ref.namelist()
            
            # Filter for resume files only
            for filename in file_list:
                # Skip directories and hidden files
                if filename.endswith('/') or filename.startswith('__MACOSX') or '/.DS_Store' in filename:
                    continue
                
                # Get file extension
                ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
                if ext not in ALLOWED:
                    continue
                
                # Extract file
                try:
                    file_data = zip_ref.read(filename)
                    if len(file_data) > MAX_SIZE:
                        print(f"Skipping {filename}: file too large")
                        continue
                    
                    # Get just the filename without path
                    clean_filename = filename.split('/')[-1]
                    
                    extracted_files.append({
                        'filename': clean_filename,
                        'data': file_data,
                        'size': len(file_data)
                    })
                except Exception as e:
                    print(f"Error extracting {filename}: {e}")
                    continue
    
    except zipfile.BadZipFile:
        raise HTTPException(status_code=400, detail="Invalid ZIP file")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing ZIP file: {str(e)}")
    
    if not extracted_files:
        raise HTTPException(status_code=400, detail="No valid resume files found in ZIP (supported: PDF, DOCX, DOC, TXT)")
    
    if len(extracted_files) > 50:
        raise HTTPException(status_code=400, detail=f"Too many files in ZIP. Found {len(extracted_files)}, max is 50")
    
    # Now process all extracted files through the pipeline
    taxonomy = _get_taxonomy()
    jobs = _get_all_jobs()
    selected_job = next((j for j in jobs if j["id"] == job_id), jobs[0] if jobs else None)

    from agents.parser_agent import parse_resume
    from db.postgres import save_candidate
    from agents.taxonomy_agent import normalize_candidate_skills
    from api.taxonomy_routes import _save_normalized_skills
    from agents.matching_agent import match_candidate_to_job
    from api.matching_routes import _save_match

    results = []
    pipeline_start = time.time()

    for file_info in extracted_files:
        card = {
            "filename": file_info['filename'],
            "status": "processing",
            "agent1": None,
            "agent2": None,
            "agent3": None,
            "trace": [],
        }

        # ── Agent 1: Parse ────────────────────────────────────────────────────
        t1 = time.time()
        try:
            parsed = parse_resume(file_info['data'], file_info['filename'])
            
            # Override job_role with the job's role if available
            if selected_job and selected_job.get("job_role"):
                parsed["job_role"] = selected_job["job_role"]
            
            candidate_id = save_candidate(parsed)
            latency1 = round((time.time() - t1) * 1000)

            card["agent1"] = {
                "status": "success",
                "latency_ms": latency1,
                "candidate_id": candidate_id,
                "name": parsed.get("name", "Unknown"),
                "email": parsed.get("email", ""),
                "phone": parsed.get("phone", ""),
                "location": parsed.get("location", ""),
                "summary": parsed.get("summary", ""),
                "job_role": parsed.get("job_role", "Software Developer"),
                "skills_raw": parsed.get("skills", []),
                "experience": parsed.get("experience", []),
                "education": parsed.get("education", []),
                "projects": parsed.get("projects", []),
                "certifications": parsed.get("certifications", []),
                "warning": parsed.get("_warning"),
            }
            card["trace"].append({"agent": "Agent 1 — Parser", "status": "✓ success", "latency_ms": latency1,
                                   "detail": f"Extracted {len(parsed.get('skills',[]))} skills, {len(parsed.get('experience',[]))} jobs, {len(parsed.get('projects',[]))} projects"})
        except Exception as e:
            card["agent1"] = {"status": "failed", "error": str(e)}
            card["trace"].append({"agent": "Agent 1 — Parser", "status": "✗ failed", "latency_ms": round((time.time()-t1)*1000), "detail": str(e)})
            card["status"] = "partial"
            results.append(card)
            continue

        # ── Agent 2: Normalize ────────────────────────────────────────────────
        t2 = time.time()
        raw_skills = [s for s in parsed.get("skills", []) if s and s.strip()]
        try:
            norm_result = normalize_candidate_skills(candidate_id, raw_skills, taxonomy)
            _save_normalized_skills(candidate_id, norm_result)
            latency2 = round((time.time() - t2) * 1000)

            normalized_names = [n["normalized"] for n in norm_result["normalized"] if not n["is_new"]]
            inferred_names = [i["skill"] for i in norm_result["inferred"]]

            card["agent2"] = {
                "status": "success",
                "latency_ms": latency2,
                "normalized": norm_result["normalized"],
                "inferred": norm_result["inferred"],
                "new_skills": norm_result["new_skills"],
                "stats": norm_result["stats"],
            }
            card["trace"].append({"agent": "Agent 2 — Normalizer", "status": "✓ success", "latency_ms": latency2,
                                   "detail": f"Matched {norm_result['stats']['matched']}, inferred {norm_result['stats']['inferred']}, flagged {norm_result['stats']['new']} new"})
        except Exception as e:
            # Graceful degradation
            normalized_names = raw_skills
            inferred_names = []
            card["agent2"] = {"status": "degraded", "error": str(e), "normalized": [], "inferred": [], "new_skills": [], "stats": {}}
            card["trace"].append({"agent": "Agent 2 — Normalizer", "status": "⚠ degraded", "latency_ms": round((time.time()-t2)*1000), "detail": f"Using raw skills. {str(e)}"})

        # ── Agent 3: Match ────────────────────────────────────────────────────
        t3 = time.time()
        all_skills = normalized_names + inferred_names
        exp_years = len(parsed.get("experience", []))  # rough estimate
        project_count = len(parsed.get("projects", []))

        if selected_job:
            try:
                match = match_candidate_to_job(
                    candidate_id=candidate_id,
                    candidate_skills=all_skills,
                    experience_years=float(exp_years),
                    job_id=selected_job["id"],
                    job_title=selected_job["title"],
                    required_skills=selected_job["required_skills"],
                    preferred_skills=selected_job["preferred_skills"],
                    threshold=threshold,
                    project_count=project_count,
                )
                _save_match(match)
                latency3 = round((time.time() - t3) * 1000)

                card["agent3"] = {
                    "status": "success",
                    "latency_ms": latency3,
                    "job_title": selected_job["title"],
                    "job_company": selected_job["company"],
                    "match_score": match["match_score"],
                    "tier": match["tier"],
                    "required_score": match["required_score"],
                    "preferred_score": match["preferred_score"],
                    "experience_boost": match["experience_boost"],
                    "matched_required": match["matched_required"],
                    "matched_preferred": match["matched_preferred"],
                    "missing_skills": match["missing_skills"],
                    "upskill_paths": match["upskill_paths"],
                    "threshold_used": threshold,
                }
                card["trace"].append({"agent": "Agent 3 — Matcher", "status": "✓ success", "latency_ms": latency3,
                                       "detail": f"Score: {match['match_score']} | Tier: {match['tier']} | Missing: {len(match['missing_skills'])} skills"})
            except Exception as e:
                card["agent3"] = {"status": "failed", "error": str(e)}
                card["trace"].append({"agent": "Agent 3 — Matcher", "status": "✗ failed", "latency_ms": round((time.time()-t3)*1000), "detail": str(e)})
        else:
            card["agent3"] = {"status": "skipped", "detail": "No job selected"}
            card["trace"].append({"agent": "Agent 3 — Matcher", "status": "— skipped", "latency_ms": 0, "detail": "No job description provided"})

        card["status"] = "complete"
        results.append(card)

    # Sort by match score descending
    results.sort(key=lambda x: (x.get("agent3") or {}).get("match_score", 0), reverse=True)

    total_latency = round((time.time() - pipeline_start) * 1000)
    succeeded = sum(1 for r in results if r["status"] == "complete")

    return {
        "pipeline_id":     str(uuid.uuid4())[:8],
        "source":          "zip_upload",
        "zip_filename":    file.filename,
        "files_extracted": len(extracted_files),
        "total":           len(results),
        "succeeded":       succeeded,
        "failed":          len(results) - succeeded,
        "total_latency_ms": total_latency,
        "job_matched_against": selected_job["title"] if selected_job else None,
        "threshold":       threshold,
        "results":         results,
    }
