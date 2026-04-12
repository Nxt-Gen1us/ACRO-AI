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

# ── LLM setup (Multi-provider support) ───────────────────────────────────────
def _get_llm_client():
    """Get LLM client based on AI_PROVIDER environment variable."""
    provider = os.getenv("AI_PROVIDER", "deterministic").lower()
    
    if provider == "groq":
        from groq import Groq
        api_key = os.getenv("GROQ_API_KEY", "")
        if not api_key or api_key == "your_groq_api_key_here":
            raise ValueError("GROQ_API_KEY not set")
        return Groq(api_key=api_key), "groq"
    
    elif provider == "openai":
        from openai import OpenAI
        api_key = os.getenv("OPENAI_API_KEY", "")
        if not api_key:
            raise ValueError("OPENAI_API_KEY not set")
        return OpenAI(api_key=api_key), "openai"
    
    elif provider == "gemini":
        import google.generativeai as genai
        api_key = os.getenv("GEMINI_API_KEY", "")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set")
        genai.configure(api_key=api_key)
        return genai, "gemini"
    
    elif provider == "anthropic":
        from anthropic import Anthropic
        api_key = os.getenv("ANTHROPIC_API_KEY", "")
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY not set")
        return Anthropic(api_key=api_key), "anthropic"
    
    else:  # deterministic or unknown
        return None, "deterministic"

EXTRACTION_PROMPT = """Extract ALL information from this resume. Return ONLY valid JSON with these exact keys:
name (IMPORTANT: extract the person's full name, NOT words like "Contact", "Resume", or "CV"), 
email, phone, location, summary, 
job_role (infer the primary job role/position this person is qualified for, e.g., "Full Stack Developer", "Data Scientist", "DevOps Engineer", "Frontend Developer", "Backend Developer", "Mobile Developer", "QA Engineer", etc.), 
skills (list of strings),
experience (list of: company, role, start_date, end_date, responsibilities),
education (list of: institution, degree, field, year),
projects (list of: title, description, technologies),
certifications (list of strings), publications (list of strings)

IMPORTANT: For the "name" field, extract the actual person's name (e.g., "Vraj Gandhi", "John Smith"), NOT generic words like "Contact", "Resume", "CV", or section headers.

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

    # Name: first non-empty line that looks like a name (not "Contact", "Resume", etc.)
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    name = "Unknown"
    
    # Skip common non-name words and patterns
    skip_words = [
        "contact", "resume", "cv", "curriculum vitae", "profile", "about", "summary", 
        "address", "location", "information", "details", "personal", "objective"
    ]
    skip_patterns = [
        r"part[-\s]?\d+",  # "Part-1A-33", "Part 1"
        r"society",  # "Society"
        r"apartment|apt",  # "Apartment", "Apt"
        r"flat|floor",  # "Flat", "Floor"
        r"^\d+",  # Starts with number
        r"street|road|avenue|lane|city|state|country",  # Address words
        r"building|block|sector|area|zone",  # More address words
        r"pin|zip|postal",  # Postal codes
        r",.*,",  # Multiple commas (address format)
        r"\w+,\s*\w+$",  # "City, State" format
        r"\d{5,}",  # Long numbers (zip codes, etc.)
    ]
    
    for line in lines[:20]:  # Check first 20 lines
        line_lower = line.lower()
        
        # Skip if it's a common header word
        if any(skip in line_lower for skip in skip_words):
            continue
            
        # Skip if it matches address patterns
        if any(re.search(pattern, line_lower) for pattern in skip_patterns):
            continue
            
        # Skip if it's an email or phone
        if "@" in line or re.search(r"\d{3,}", line):
            continue
            
        # Skip if it's too long (likely a sentence)
        if len(line.split()) > 5:
            continue
            
        # Skip if it's all caps and short (likely a section header)
        if line.isupper() and len(line) < 20:
            continue
            
        # Skip if it contains too many special characters (likely not a name)
        special_chars = len(re.findall(r"[^\w\s\-\']", line))
        if special_chars > 1:
            continue
            
        # Skip if it's too short (single word)
        if len(line.split()) < 2:
            continue
            
        # This looks like a name!
        if len(line) < 50:
            name = line
            break
    
    # If still no name found, try to extract from email
    if name == "Unknown" and email_match:
        email_local = email_match.group(0).split("@")[0]
        # Try to extract name from email (e.g., vrajgandhi06 -> Vraj Gandhi)
        # Remove numbers
        email_name = re.sub(r'\d+', '', email_local)
        # Split camelCase or remove common separators
        email_name = re.sub(r'([a-z])([A-Z])', r'\1 \2', email_name)
        email_name = email_name.replace('.', ' ').replace('_', ' ').replace('-', ' ')
        # Capitalize each word
        name = ' '.join(word.capitalize() for word in email_name.split() if word)
        if not name:
            name = "Unknown"
    
    # If still no name, use first line that's not obviously wrong
    if name == "Unknown" and lines:
        for line in lines[:5]:
            if len(line.split()) >= 2 and len(line) < 50 and not re.search(r'\d{3,}', line):
                name = line
                break
        if name == "Unknown":
            name = lines[0]

    # Infer job role from skills (basic heuristic)
    job_role = "Software Developer"  # default
    skills_lower = " ".join(skills).lower()
    if any(k in skills_lower for k in ["react", "vue", "angular", "frontend", "css", "html"]):
        job_role = "Frontend Developer"
    elif any(k in skills_lower for k in ["node", "django", "flask", "backend", "api", "database"]):
        job_role = "Backend Developer"
    elif any(k in skills_lower for k in ["react", "node", "full stack", "fullstack", "mern", "mean"]):
        job_role = "Full Stack Developer"
    elif any(k in skills_lower for k in ["data science", "machine learning", "ml", "ai", "tensorflow", "pytorch"]):
        job_role = "Data Scientist"
    elif any(k in skills_lower for k in ["devops", "kubernetes", "docker", "ci/cd", "jenkins", "terraform"]):
        job_role = "DevOps Engineer"
    elif any(k in skills_lower for k in ["qa", "testing", "selenium", "test automation", "quality assurance"]):
        job_role = "QA Engineer"
    elif any(k in skills_lower for k in ["mobile", "android", "ios", "react native", "flutter", "swift", "kotlin"]):
        job_role = "Mobile Developer"

    return {
        "name":           name,
        "email":          email_match.group(0) if email_match else "",
        "phone":          phone_match.group(0).strip() if phone_match else "",
        "location":       "",
        "summary":        "",
        "job_role":       job_role,
        "skills":         skills[:30],
        "experience":     [],
        "education":      [],
        "projects":       [],
        "certifications": [],
        "publications":   [],
    }


# ── LLM extraction ────────────────────────────────────────────────────────────

def _llm_extract(text: str) -> dict:
    """Use configured AI provider to extract structured data from resume text."""
    try:
        client, provider = _get_llm_client()
    except ValueError as e:
        raise Exception(f"AI provider configuration error: {str(e)}")
    
    truncated = text[:6000]
    
    if provider == "groq":
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            temperature=0,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": "You are a precise resume parser. Return only valid JSON with no markdown, no code blocks, no extra text."},
                {"role": "user", "content": EXTRACTION_PROMPT.format(text=truncated)},
            ],
        )
        raw = response.choices[0].message.content.strip()
    
    elif provider == "openai":
        response = client.chat.completions.create(
            model="gpt-4o-mini",  # or gpt-4o for better quality
            temperature=0,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": "You are a precise resume parser. Return only valid JSON with no markdown, no code blocks, no extra text."},
                {"role": "user", "content": EXTRACTION_PROMPT.format(text=truncated)},
            ],
        )
        raw = response.choices[0].message.content.strip()
    
    elif provider == "gemini":
        model = client.GenerativeModel('gemini-1.5-flash')
        prompt = f"You are a precise resume parser. Return only valid JSON.\n\n{EXTRACTION_PROMPT.format(text=truncated)}"
        response = model.generate_content(
            prompt,
            generation_config={"temperature": 0}
        )
        raw = response.text.strip()
    
    elif provider == "anthropic":
        response = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=2000,
            temperature=0,
            messages=[
                {"role": "user", "content": f"You are a precise resume parser. Return only valid JSON.\n\n{EXTRACTION_PROMPT.format(text=truncated)}"}
            ]
        )
        raw = response.content[0].text.strip()
    
    else:
        raise Exception(f"Unknown provider: {provider}")
    
    # Clean up markdown code blocks if present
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
    provider = os.getenv("AI_PROVIDER", "deterministic").lower()
    
    if provider != "deterministic":
        try:
            parsed = _llm_extract(raw_text)
            parsed["_ai_provider"] = provider
        except Exception as e:
            # Graceful degradation — fall back to regex
            parsed = _regex_extract(raw_text)
            parsed["_warning"] = f"AI extraction failed ({str(e)}), used deterministic fallback"
            parsed["_ai_provider"] = "deterministic (fallback)"
    else:
        # Deterministic mode — use regex extraction
        parsed = _regex_extract(raw_text)
        parsed["_ai_provider"] = "deterministic"
        parsed["_info"] = "Using deterministic regex extraction. Set AI_PROVIDER in .env to use AI parsing."

    # Step 3: Attach raw text for downstream agents
    parsed["_raw_text"] = raw_text[:3000]
    parsed["_source_file"] = filename

    return parsed
