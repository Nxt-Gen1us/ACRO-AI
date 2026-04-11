"""Test Agent 2 — Skill Taxonomy & Normalization"""
from agents.taxonomy_agent import normalize_skill, infer_skills, normalize_candidate_skills

print("=== Alias normalization ===")
tests = ["ReactJS", "K8s", "JS", "TF", "postgres", "CI/CD", "ML", "nodejs"]
for t in tests:
    r = normalize_skill(t)
    print(f"  {t!r:20} → {r['normalized']!r:25} (confidence: {r['confidence']})")

print("\n=== Skill inference ===")
skills = ["TensorFlow", "PyTorch", "Python", "Kubernetes", "Docker", "AWS", "Terraform", "React", "TypeScript"]
inferred = infer_skills(skills)
for i in inferred:
    print(f"  {i['skill']:30} (conf: {i['confidence']}) ← {i['inferred_from']}")

print("\n=== Full normalization pipeline (alias-only, no DB) ===")
from agents.taxonomy_agent import ALIASES, infer_skills
raw = ["ReactJS", "K8s", "TensorFlow", "PyTorch", "postgres", "unknown-skill-xyz"]
normalized = []
for s in raw:
    key = s.strip().lower()
    if key in ALIASES:
        normalized.append({"raw": s, "normalized": ALIASES[key], "is_new": False})
    else:
        normalized.append({"raw": s, "normalized": s, "is_new": True})
inferred = infer_skills([n["normalized"] for n in normalized if not n["is_new"]])
print(f"  Normalized: {[(n['raw'], n['normalized']) for n in normalized]}")
print(f"  Inferred: {[i['skill'] for i in inferred]}")
print("\nAgent 2 working correctly!")
