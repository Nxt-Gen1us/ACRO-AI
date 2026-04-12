import os
import re
import json
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Build connection string from environment variables
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'vraj12345')
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = os.getenv('DB_PORT', '5432')
DB_NAME = os.getenv('DB_NAME', 'talent_match')

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

print(f"[DB] Connecting to: postgresql://{DB_USER}:***@{DB_HOST}:{DB_PORT}/{DB_NAME}")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def _parse_date(val):
    """Convert various date strings to YYYY-MM-DD or None."""
    if not val or str(val).strip() in ("Present", "Now", "Current", "present", "now", ""):
        return None
    val = str(val).strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}$", val):
        return val
    if re.match(r"^\d{4}-\d{2}$", val):
        return val + "-01"
    months = {"jan":1,"feb":2,"mar":3,"apr":4,"may":5,"jun":6,"jul":7,"aug":8,"sep":9,"oct":10,"nov":11,"dec":12}
    m = re.match(r"([a-zA-Z]+)\s+(\d{4})", val)
    if m:
        mon = months.get(m.group(1).lower()[:3], 1)
        return f"{m.group(2)}-{mon:02d}-01"
    # Just a 4-digit year
    m = re.match(r"(\d{4})", val)
    if m:
        return f"{m.group(1)}-01-01"
    return None

def _parse_year(val) -> int | None:
    """Extract a 4-digit year integer from any string like '2024', '2024-2028', 'Expected 2027'."""
    if val is None:
        return None
    if isinstance(val, int):
        return val if 1900 <= val <= 2100 else None
    # Find first 4-digit number in the string
    m = re.search(r"\b(19|20)\d{2}\b", str(val))
    return int(m.group(0)) if m else None

def _to_str(val) -> str:
    """Safely convert responsibilities/certifications to string."""
    if val is None:
        return ""
    if isinstance(val, list):
        return "\n".join(str(v) for v in val)
    return str(val)

def _to_list(val) -> list:
    """Ensure value is a list of strings."""
    if val is None:
        return []
    if isinstance(val, list):
        return [str(v) for v in val]
    if isinstance(val, str):
        return [val] if val.strip() else []
    return [str(val)]

def save_candidate(parsed: dict) -> str:
    """Insert parsed candidate into DB and return UUID."""
    with engine.connect() as conn:
        result = conn.execute(text("""
            INSERT INTO candidates (full_name, email, phone, location, summary, job_role)
            VALUES (:full_name, :email, :phone, :location, :summary, :job_role)
            ON CONFLICT (email) DO UPDATE
              SET full_name=EXCLUDED.full_name,
                  phone=EXCLUDED.phone,
                  location=EXCLUDED.location,
                  summary=EXCLUDED.summary,
                  job_role=EXCLUDED.job_role,
                  updated_at=CURRENT_TIMESTAMP
            RETURNING id
        """), {
            "full_name": parsed.get("name") or "Unknown",
            "email":     parsed.get("email") or f"unknown_{os.urandom(4).hex()}@noemail.com",
            "phone":     parsed.get("phone") or "",
            "location":  parsed.get("location") or "",
            "summary":   parsed.get("summary") or "",
            "job_role":  parsed.get("job_role") or "Software Developer",
        })
        candidate_id = str(result.fetchone()[0])

        # Delete existing skills, experience, education, projects, certifications, publications
        # to avoid duplicates when re-uploading the same resume
        conn.execute(text("DELETE FROM candidate_skills WHERE candidate_id = :cid"), {"cid": candidate_id})
        conn.execute(text("DELETE FROM candidate_experience WHERE candidate_id = :cid"), {"cid": candidate_id})
        conn.execute(text("DELETE FROM candidate_education WHERE candidate_id = :cid"), {"cid": candidate_id})
        conn.execute(text("DELETE FROM candidate_projects WHERE candidate_id = :cid"), {"cid": candidate_id})
        conn.execute(text("DELETE FROM candidate_certifications WHERE candidate_id = :cid"), {"cid": candidate_id})
        conn.execute(text("DELETE FROM candidate_publications WHERE candidate_id = :cid"), {"cid": candidate_id})

        # Skills — handle list of strings or list of dicts
        for skill in _to_list(parsed.get("skills")):
            if not skill.strip():
                continue
            conn.execute(text("""
                INSERT INTO candidate_skills (candidate_id, raw_skill, normalized_skill, skill_type)
                VALUES (:cid, :raw, :raw, 'technical')
            """), {"cid": candidate_id, "raw": skill.strip()})

        # Experience
        for exp in (parsed.get("experience") or []):
            if not isinstance(exp, dict):
                continue
            conn.execute(text("""
                INSERT INTO candidate_experience
                  (candidate_id, company_name, role, start_date, end_date, responsibilities)
                VALUES (:cid, :company, :role, :start, :end, :resp)
            """), {
                "cid":     candidate_id,
                "company": exp.get("company") or "",
                "role":    exp.get("role") or "",
                "start":   _parse_date(exp.get("start_date")),
                "end":     _parse_date(exp.get("end_date")),
                "resp":    _to_str(exp.get("responsibilities")),
            })

        # Education — fix graduation_year parsing
        for edu in (parsed.get("education") or []):
            if not isinstance(edu, dict):
                continue
            conn.execute(text("""
                INSERT INTO candidate_education
                  (candidate_id, institution, degree, field_of_study, graduation_year)
                VALUES (:cid, :inst, :deg, :field, :year)
            """), {
                "cid":   candidate_id,
                "inst":  edu.get("institution") or "",
                "deg":   edu.get("degree") or "",
                "field": edu.get("field") or "",
                "year":  _parse_year(edu.get("year")),   # safely extract integer year
            })

        # Projects
        for proj in (parsed.get("projects") or []):
            if not isinstance(proj, dict):
                continue
            conn.execute(text("""
                INSERT INTO candidate_projects
                  (candidate_id, title, description, technologies_used)
                VALUES (:cid, :title, :desc, :tech)
            """), {
                "cid":   candidate_id,
                "title": proj.get("title") or "",
                "desc":  proj.get("description") or "",
                "tech":  json.dumps(_to_list(proj.get("technologies"))),
            })

        # Certifications — handle string or list
        for cert in _to_list(parsed.get("certifications")):
            if not cert.strip():
                continue
            conn.execute(text("""
                INSERT INTO candidate_certifications (candidate_id, name)
                VALUES (:cid, :name)
            """), {"cid": candidate_id, "name": cert.strip()})

        # Publications
        for pub in _to_list(parsed.get("publications")):
            if not pub.strip():
                continue
            conn.execute(text("""
                INSERT INTO candidate_publications (candidate_id, title)
                VALUES (:cid, :title)
            """), {"cid": candidate_id, "title": pub.strip()})

        conn.commit()
        return candidate_id
