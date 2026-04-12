"""Test the expanded alias map and prefix stripping."""
from agents.taxonomy_agent import normalize_skill

# Exactly the skills seen in the screenshot
test_cases = [
    "Languages: JS",
    "Frameworks: Node.js",
    "DevOps: K8S",
    "ML: TF",
    "NLP",
    "Natural Language Processing",
    "K8s",
    "JS",
    "CI/CD",
    "CD",
    "HuggingFace",
    "Transformers",
    "Other: REST",
    "APIs",
    "Microservices",
    "NLP Intent Classifier",
    "Machine Learning",
    "Frontend Development",
    "SQL",
    "PostgreSQL",
    "MongoDB",
    "GraphQL",
    "FastAPI",
    "PyTorch",
    "TypeScript",
    "React",
    "Docker",
    "AWS",
    "Helm",
]

print(f"{'Raw Skill':<35} {'Normalized':<30} {'Conf':<6} {'New?'}")
print("-" * 80)
for skill in test_cases:
    r = normalize_skill(skill)
    changed = "✓" if r["normalized"] != skill else "~"
    new = "⚠ NEW" if r["is_new"] else ""
    print(f"{changed} {skill:<33} {r['normalized']:<30} {r['confidence']:<6} {new}")
