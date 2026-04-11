"""
Phase 2 — Skill Taxonomy & Normalization Agent

What it does:
1. Loads the skill taxonomy from PostgreSQL into ChromaDB (vector store)
2. For each raw skill extracted by Agent 1, finds the closest canonical match
3. Infers higher-level skills (TensorFlow + PyTorch → Deep Learning)
4. Flags unknown skills for human review
5. Updates candidate_skills with normalized values and confidence scores
6. Updates normalized_skills table

Uses: sentence-transformers (all-MiniLM-L6-v2) — free, runs locally, ~80MB
"""

import os
import json
import logging
from typing import Optional
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

# ── Skill inference rules ─────────────────────────────────────────────────────
# If candidate has ALL skills in the "requires" list → infer the "infers" skill
INFERENCE_RULES = [
    {"requires": ["TensorFlow", "PyTorch"],          "infers": "Deep Learning",        "confidence": 0.90},
    {"requires": ["TensorFlow"],                      "infers": "Machine Learning",     "confidence": 0.85},
    {"requires": ["PyTorch"],                         "infers": "Machine Learning",     "confidence": 0.85},
    {"requires": ["React", "TypeScript"],             "infers": "Frontend Development", "confidence": 0.88},
    {"requires": ["React", "Node.js"],                "infers": "Full Stack Development","confidence": 0.85},
    {"requires": ["Kubernetes", "Docker"],            "infers": "Container Orchestration","confidence": 0.90},
    {"requires": ["AWS", "Terraform"],                "infers": "Cloud Infrastructure", "confidence": 0.88},
    {"requires": ["Python", "SQL"],                   "infers": "Data Engineering",     "confidence": 0.80},
    {"requires": ["Python", "TensorFlow"],            "infers": "MLOps",                "confidence": 0.75},
    {"requires": ["Kubernetes", "CI/CD"],             "infers": "DevOps",               "confidence": 0.88},
    {"requires": ["PostgreSQL"],                      "infers": "SQL",                  "confidence": 0.95},
    {"requires": ["MySQL"],                           "infers": "SQL",                  "confidence": 0.95},
    {"requires": ["React Native"],                    "infers": "Mobile Development",   "confidence": 0.90},
    {"requires": ["Swift"],                           "infers": "iOS Development",      "confidence": 0.92},
    {"requires": ["Kotlin"],                          "infers": "Android Development",  "confidence": 0.92},
]

# Synonym/alias map — maps raw variants to canonical names
ALIASES = {
    "js": "JavaScript", "javascript": "JavaScript",
    "ts": "TypeScript", "typescript": "TypeScript",
    "reactjs": "React", "react.js": "React",
    "vuejs": "Vue.js", "vue": "Vue.js",
    "nodejs": "Node.js", "node": "Node.js",
    "k8s": "Kubernetes", "kube": "Kubernetes",
    "tf": "TensorFlow", "tensorflow2": "TensorFlow",
    "torch": "PyTorch",
    "ml": "Machine Learning",
    "ai": "Artificial Intelligence",
    "nlp": "Natural Language Processing",
    "cv": "Computer Vision",
    "aws": "AWS", "amazon web services": "AWS",
    "gcp": "GCP", "google cloud": "GCP",
    "azure": "Azure", "microsoft azure": "Azure",
    "postgres": "PostgreSQL", "psql": "PostgreSQL",
    "mongo": "MongoDB", "mongodb": "MongoDB",
    "ci/cd": "CI/CD", "cicd": "CI/CD",
    "rest": "REST APIs", "rest api": "REST APIs",
    "graphql": "GraphQL", "gql": "GraphQL",
    "docker": "Docker", "containerization": "Docker",
    "git": "Git", "github": "Git",
    "linux": "Linux", "unix": "Linux",
    "ml ops": "MLOps", "ml operations": "MLOps",
    "deep learning": "Deep Learning", "dl": "Deep Learning",
    "react native": "React Native", "rn": "React Native",
}


# ── ChromaDB + Embeddings setup ───────────────────────────────────────────────

_model = None
_chroma_client = None
_collection = None

def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        logger.info("Loading sentence-transformers model (first load may take ~30s)...")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("Model loaded.")
    return _model

def _get_collection():
    global _chroma_client, _collection
    if _collection is None:
        import chromadb
        _chroma_client = chromadb.Client()  # in-memory
        _collection = _chroma_client.get_or_create_collection(
            name="skill_taxonomy",
            metadata={"hnsw:space": "cosine"}
        )
    return _collection


# ── Load taxonomy into ChromaDB ───────────────────────────────────────────────

def load_taxonomy(skills: list[dict]) -> int:
    """
    Load skill taxonomy entries into ChromaDB vector store.
    Each skill: {"id": int, "skill_name": str, "category": str, "aliases": list}
    Returns number of skills loaded.
    """
    collection = _get_collection()
    model = _get_model()

    if collection.count() > 0:
        logger.info(f"Taxonomy already loaded ({collection.count()} skills). Skipping.")
        return collection.count()

    if not skills:
        logger.warning("No skills provided to load_taxonomy.")
        return 0

    skill_names = [s["skill_name"] for s in skills]
    embeddings = model.encode(skill_names, show_progress_bar=False).tolist()

    collection.add(
        ids=[str(s["id"]) for s in skills],
        documents=skill_names,
        embeddings=embeddings,
        metadatas=[{"category": s.get("category", ""), "aliases": json.dumps(s.get("aliases") or [])} for s in skills],
    )
    logger.info(f"Loaded {len(skills)} skills into ChromaDB.")
    return len(skills)


# ── Normalize a single skill ──────────────────────────────────────────────────

def normalize_skill(raw_skill: str, threshold: float = 0.75) -> dict:
    """
    Map a raw skill string to its canonical taxonomy entry.

    Returns:
        {
            "raw": str,
            "normalized": str,
            "category": str,
            "confidence": float,
            "is_new": bool  — True if no good match found
        }
    """
    if not raw_skill or not raw_skill.strip():
        return {"raw": raw_skill, "normalized": raw_skill, "category": "", "confidence": 0.0, "is_new": True}

    # Step 1: Check alias map first (fast, exact)
    alias_key = raw_skill.strip().lower()
    if alias_key in ALIASES:
        canonical = ALIASES[alias_key]
        return {"raw": raw_skill, "normalized": canonical, "category": "", "confidence": 1.0, "is_new": False}

    collection = _get_collection()

    # Step 2: If taxonomy is empty, return as-is
    if collection.count() == 0:
        return {"raw": raw_skill, "normalized": raw_skill, "category": "", "confidence": 0.5, "is_new": True}

    # Step 3: Semantic similarity search
    model = _get_model()
    embedding = model.encode([raw_skill.strip()], show_progress_bar=False).tolist()
    results = collection.query(query_embeddings=embedding, n_results=1, include=["documents", "distances", "metadatas"])

    if not results["documents"] or not results["documents"][0]:
        return {"raw": raw_skill, "normalized": raw_skill, "category": "", "confidence": 0.0, "is_new": True}

    best_match = results["documents"][0][0]
    distance = results["distances"][0][0]
    confidence = round(1.0 - distance, 3)  # cosine distance → similarity
    metadata = results["metadatas"][0][0] if results["metadatas"] else {}

    if confidence >= threshold:
        return {
            "raw":        raw_skill,
            "normalized": best_match,
            "category":   metadata.get("category", ""),
            "confidence": confidence,
            "is_new":     False,
        }
    else:
        return {
            "raw":        raw_skill,
            "normalized": raw_skill,  # keep original if no good match
            "category":   "",
            "confidence": confidence,
            "is_new":     True,  # flag for human review
        }


# ── Infer higher-level skills ─────────────────────────────────────────────────

def infer_skills(normalized_skills: list[str]) -> list[dict]:
    """
    Given a list of normalized skill names, apply inference rules
    to add implied higher-level skills.

    Returns list of inferred skills: [{"skill": str, "confidence": float, "inferred_from": list}]
    """
    skill_set = {s.lower() for s in normalized_skills}
    inferred = []

    for rule in INFERENCE_RULES:
        required = [r.lower() for r in rule["requires"]]
        if all(r in skill_set for r in required):
            inferred_name = rule["infers"]
            # Don't add if already present
            if inferred_name.lower() not in skill_set:
                inferred.append({
                    "skill":          inferred_name,
                    "confidence":     rule["confidence"],
                    "inferred_from":  rule["requires"],
                })
                skill_set.add(inferred_name.lower())  # prevent duplicates

    return inferred


# ── Main normalization pipeline ───────────────────────────────────────────────

def normalize_candidate_skills(
    candidate_id: str,
    raw_skills: list[str],
    taxonomy_skills: list[dict],
) -> dict:
    """
    Full Agent 2 pipeline for one candidate:
    1. Load taxonomy into ChromaDB (if not already loaded)
    2. Normalize each raw skill
    3. Infer higher-level skills
    4. Return structured result

    Returns:
        {
            "candidate_id": str,
            "normalized": [{"raw", "normalized", "category", "confidence", "is_new"}],
            "inferred": [{"skill", "confidence", "inferred_from"}],
            "new_skills": [str],  — unknown skills for human review
            "stats": {"total", "matched", "new", "inferred"}
        }
    """
    # Load taxonomy
    load_taxonomy(taxonomy_skills)

    # Normalize each skill
    normalized = []
    for skill in raw_skills:
        if skill and skill.strip():
            result = normalize_skill(skill.strip())
            normalized.append(result)

    # Infer higher-level skills
    canonical_names = [n["normalized"] for n in normalized if not n["is_new"]]
    inferred = infer_skills(canonical_names)

    # Collect unknown skills
    new_skills = [n["raw"] for n in normalized if n["is_new"]]

    return {
        "candidate_id": candidate_id,
        "normalized":   normalized,
        "inferred":     inferred,
        "new_skills":   new_skills,
        "stats": {
            "total":    len(normalized),
            "matched":  len([n for n in normalized if not n["is_new"]]),
            "new":      len(new_skills),
            "inferred": len(inferred),
        },
    }
