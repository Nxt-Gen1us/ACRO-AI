"""
Phase 1 — Resume Parser Agent
Supports: PDF, DOCX, TXT
Extracts: personal info, skills, experience, education, projects, certifications
Uses: pdfplumber (PDF), python-docx (DOCX), LLM (structured extraction)
"""

import io
import json
import re
import os
from typing import Optional

import pdfplumber
from docx import Document
from dotenv import load_dotenv

load_dotenv()

# ── LLM setup (Groq — free, fast) ────────────────────────────────────────────
def _get_llm_client():
    from groq import Groq
    return Groq(api_key=os.getenv("GROQ_API_KEY"))

EXTRACTION_PROMPT = """Extract ALL information from this resume. Return ONLY valid JSON with these exact keys:
name, email, phone, location, summary, skills (list of strings),
experience (list of: company, role, start_date, end_date, responsibilities),
education (list of: institution, degree, field, year),
projects (list of: title, description, technologies),
certifications (list of strings), publications (list of strings)

Resume:
{text}
"""

# ── Text extractors ───────────────────────────────────────────────────────────

def extract_text_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using pdfplumber (handles multi-column layouts)."""
    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            # Try table extraction first (for tabular resumes)
            tables = page.extract_tables()
            if tables:
                for table in tables:
                    for row in table:
                        text_parts.append(" | ".join(cell or "" for cell in row))
            # Then plain text
            page_text = page.extract_text(x_tolerance=3, y_tolerance=3)
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)


def extract_text_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX preserving paragraph structure."""
    doc = Document(io.BytesIO(file_bytes))
    parts = []
    for para in doc.paragraphs:
        if para.text.strip():
            parts.append(para.text.strip())
    # Also extract from tables inside DOCX
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)
    return "\n".join(parts)


def extract_text_txt(file_bytes: bytes) -> str:
    """Decode plain text resume."""
    for encoding in ("utf-8", "latin-1", "cp1252"):
        try:
            return file_bytes.decode(encoding)
        except UnicodeDecodeError:
            continue
    return file_bytes.decode("utf-8", errors="replace")


# ── Regex fallback parser (no LLM needed) ────────────────────────────────────

def _regex_extract(text: str) -> dict:
    """
    Lightweight regex-based extraction as fallback when no OpenAI key is set.
    Covers: email, phone, skills section.
    """
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}", text)
    phone_match = re.search(r"(\+?\d[\d\s\-().]{7,}\d)", text)

    # Detect skills section
    skills = []
    skill_section = re.search(
        r"(?:skills?|technical skills?|core competencies)[:\s]*(.*?)(?:\n\n|\Z)",
        text, re.IGNORECASE | re.DOTALL
    )
    if skill_section:
        raw = skill_section.group(1)
        skills = [s.strip() for s in re.split(r"[,•|\n/]", raw) if len(s.strip()) > 1]

    # Name: first non-empty line that looks like a name
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    name = lines[0] if lines else "Unknown"

    return {
        "name":           name,
        "email":          email_match.group(0) if email_match else "",
        "phone":          phone_match.group(0).strip() if phone_match else "",
        "location":       "",
        "summary":        "",
        "skills":         skills[:30],
        "experience":     [],
        "education":      [],
        "projects":       [],
        "certifications": [],
        "publications":   [],
    }


# ── LLM extraction ────────────────────────────────────────────────────────────

def _llm_extract(text: str) -> dict:
    """Use Groq llama-3.3-70b to extract structured data from resume text."""
    client = _get_llm_client()
    truncated = text[:6000]
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        temperature=0,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a precise resume parser. Return only valid JSON with no markdown, no code blocks, no extra text."},
            {"role": "user",   "content": EXTRACTION_PROMPT.format(text=truncated)},
        ],
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    return json.loads(raw)


# ── Main parse function ───────────────────────────────────────────────────────

def parse_resume(file_bytes: bytes, filename: str) -> dict:
    """
    Main entry point for the Parser Agent.
    1. Detect file type from filename
    2. Extract raw text
    3. Run LLM extraction (fallback to regex if no API key)
    4. Return structured dict
    """
    ext = filename.rsplit(".", 1)[-1].lower()

    # Step 1: Extract raw text
    if ext == "pdf":
        raw_text = extract_text_pdf(file_bytes)
    elif ext in ("docx", "doc"):
        raw_text = extract_text_docx(file_bytes)
    elif ext == "txt":
        raw_text = extract_text_txt(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: .{ext}. Supported: pdf, docx, txt")

    if not raw_text.strip():
        raise ValueError("Could not extract any text from the file. It may be image-based or corrupted.")

    # Step 2: Structured extraction
    api_key = os.getenv("GROQ_API_KEY", "")
    if api_key and api_key != "your_groq_api_key_here":
        try:
            parsed = _llm_extract(raw_text)
        except Exception as e:
            # Graceful degradation — fall back to regex
            parsed = _regex_extract(raw_text)
            parsed["_warning"] = f"LLM extraction failed ({str(e)}), used regex fallback"
    else:
        # No API key — use regex fallback
        parsed = _regex_extract(raw_text)
        parsed["_warning"] = "No Groq API key set — used regex extraction. Set GROQ_API_KEY in ai-backend/.env for full AI parsing."

    # Step 3: Attach raw text for downstream agents
    parsed["_raw_text"] = raw_text[:3000]
    parsed["_source_file"] = filename

    return parsed
