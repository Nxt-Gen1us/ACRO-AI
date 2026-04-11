"""
Phase 3 — Semantic Skill-to-Job Matching Agent

Implements ALL hackathon requirements:
- Vector embedding-based skill matching (sentence-transformers all-MiniLM-L6-v2)
- Weighted scoring: required skills (70%) vs preferred/nice-to-have (30%)
- Experience depth weighting (years of experience + project complexity)
- Gap analysis: identifies missing skills + suggests upskilling paths
- Configurable matching threshold (precision vs recall trade-off)
"""

import os
import json
import logging
import time
from typing import Optional
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

# ── Upskilling paths ──────────────────────────────────────────────────────────
UPSKILL_PATHS = {
    "Kubernetes":        ["Docker", "Linux", "CI/CD", "YAML"],
    "TensorFlow":        ["Python", "NumPy", "Linear Algebra"],
    "PyTorch":           ["Python", "NumPy", "Deep Learning basics"],
    "MLOps":             ["Docker", "Kubernetes", "Python", "CI/CD"],
    "AWS":               ["Linux", "Networking", "Docker", "Cloud basics"],
    "GCP":               ["Linux", "Docker", "Kubernetes"],
    "React":             ["JavaScript", "HTML", "CSS", "DOM"],
    "TypeScript":        ["JavaScript", "Type systems"],
    "GraphQL":           ["REST APIs", "Node.js", "API design"],
    "Go":                ["Python or C", "Concurrency concepts"],
    "Deep Learning":     ["Python", "TensorFlow or PyTorch", "Linear Algebra"],
    "NLP":               ["Python", "Deep Learning", "Linguistics basics"],
    "Data Engineering":  ["Python", "SQL", "Apache Spark", "Airflow"],
    "DevOps":            ["Linux", "Docker", "CI/CD", "Scripting"],
    "Apache Spark":      ["Python", "SQL", "Distributed systems"],
    "Terraform":         ["Cloud provider basics", "HCL syntax", "Infrastructure concepts"],
    "gRPC":              ["Protocol Buffers", "REST APIs", "Networking"],
    "Redis":             ["Caching concepts", "Data structures", "Linux"],
}

# ── Model singleton ───────────────────────────────────────────────────────────
_model = None

def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        logger.info("Loading sentence-transformers model...")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("Matching model ready.")
    return _model


# ── Semantic similarity ───────────────────────────────────────────────────────

def _semantic_score(
    candidate_skills: list[str],
    job_skills: list[str],
    threshold: float = 0.65,
) -> tuple[float, list[str], list[str]]:
    """
    Compute semantic similarity between candidate skills and job skills.
    threshold: configurable — lower = more recall, higher = more precision.
    Returns (score 0-1, matched_skills, missing_skills)
    """
    if not job_skills:
        return 1.0, [], []
    if not candidate_skills:
        return 0.0, [], list(job_skills)

    import numpy as np
    model = _get_model()

    candidate_embs = model.encode(candidate_skills, show_progress_bar=False)
    job_embs = model.encode(job_skills, show_progress_bar=False)

    matched, missing = [], []
    for i, job_skill in enumerate(job_skills):
        job_emb = job_embs[i]
        # Cosine similarity
        norms = np.linalg.norm(candidate_embs, axis=1) * np.linalg.norm(job_emb) + 1e-8
        sims = np.dot(candidate_embs, job_emb) / norms
        best_sim = float(sims.max())
        if best_sim >= threshold:
            matched.append(job_skill)
        else:
            missing.append(job_skill)

    score = len(matched) / len(job_skills)
    return score, matched, missing


# ── Experience depth weighting ────────────────────────────────────────────────

def _experience_boost(experience_years: float, project_count: int = 0) -> float:
    """
    Boost based on years of experience AND project complexity.
    Max boost: +10 points
    """
    # Years of experience component (max +7.5)
    if experience_years >= 9:   year_boost = 7.5
    elif experience_years >= 6: year_boost = 5.0
    elif experience_years >= 3: year_boost = 2.5
    else:                       year_boost = 0.0

    # Project complexity component (max +2.5)
    if project_count >= 5:      proj_boost = 2.5
    elif project_count >= 3:    proj_boost = 1.5
    elif project_count >= 1:    proj_boost = 0.5
    else:                       proj_boost = 0.0

    return round(year_boost + proj_boost, 1)


# ── Upskilling recommendations ────────────────────────────────────────────────

def _get_upskill_recommendations(missing_skills: list[str]) -> list[dict]:
    """For each missing skill, suggest a learning path."""
    recommendations = []
    for skill in missing_skills[:5]:
        prereqs = UPSKILL_PATHS.get(skill, [f"Study {skill} fundamentals", "Practice projects"])
        recommendations.append({
            "missing_skill": skill,
            "learn_first":   prereqs[:3],
            "estimated_weeks": 4 if len(prereqs) <= 2 else 8,
        })
    return recommendations


# ── Main match function ───────────────────────────────────────────────────────

def match_candidate_to_job(
    candidate_id: str,
    candidate_skills: list[str],
    experience_years: float,
    job_id: str,
    job_title: str,
    required_skills: list[str],
    preferred_skills: list[str],
    threshold: float = 0.65,
    project_count: int = 0,
) -> dict:
    """
    Full Agent 3 pipeline for one candidate-job pair.

    Scoring formula:
      base = (required_match% × 70) + (preferred_match% × 30)
      final = min(100, base + experience_boost)

    threshold: 0.5 = high recall (more matches), 0.8 = high precision (strict)
    """
    start_time = time.time()

    # Required skills (70% weight)
    req_score, req_matched, req_missing = _semantic_score(
        candidate_skills, required_skills, threshold
    )

    # Preferred/nice-to-have skills (30% weight)
    if preferred_skills:
        pref_score, pref_matched, pref_missing = _semantic_score(
            candidate_skills, preferred_skills, threshold
        )
    else:
        pref_score, pref_matched, pref_missing = 1.0, [], []

    # Weighted base score
    base_score = (req_score * 70) + (pref_score * 30)

    # Experience depth weighting
    exp_boost = _experience_boost(experience_years, project_count)
    final_score = min(100.0, round(base_score + exp_boost, 2))

    # Tier
    if final_score >= 90:   tier = "S"
    elif final_score >= 80: tier = "A"
    elif final_score >= 70: tier = "B"
    else:                   tier = "C"

    # Gap analysis
    all_missing = req_missing + [s for s in pref_missing if s not in req_missing]
    upskill_paths = _get_upskill_recommendations(req_missing)

    latency_ms = round((time.time() - start_time) * 1000, 1)

    return {
        "candidate_id":       candidate_id,
        "job_id":             job_id,
        "job_title":          job_title,
        "match_score":        final_score,
        "tier":               tier,
        # Score breakdown
        "required_score":     round(req_score * 100, 1),
        "preferred_score":    round(pref_score * 100, 1),
        "experience_boost":   exp_boost,
        "base_score":         round(base_score, 2),
        # Skill details
        "matched_required":   req_matched,
        "matched_preferred":  pref_matched,
        "missing_skills":     req_missing,
        "recommended_skills": [r["missing_skill"] for r in upskill_paths],
        "upskill_paths":      upskill_paths,
        # Config used
        "threshold_used":     threshold,
        "skills_evaluated":   len(candidate_skills),
        # Observability
        "latency_ms":         latency_ms,
    }


# ── Batch matching ────────────────────────────────────────────────────────────

def match_all_candidates_to_job(
    job_id: str,
    job_title: str,
    required_skills: list[str],
    preferred_skills: list[str],
    candidates: list[dict],
    threshold: float = 0.65,
) -> list[dict]:
    """
    Match all candidates against a single job.
    candidates: [{"id", "skills", "experience_years", "project_count"}]
    Returns ranked list sorted by match_score descending.
    """
    results = []
    for c in candidates:
        result = match_candidate_to_job(
            candidate_id=c["id"],
            candidate_skills=c.get("skills", []),
            experience_years=c.get("experience_years", 0),
            job_id=job_id,
            job_title=job_title,
            required_skills=required_skills,
            preferred_skills=preferred_skills,
            threshold=threshold,
            project_count=c.get("project_count", 0),
        )
        results.append(result)

    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results
