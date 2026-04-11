"""Test Groq extraction directly (bypassing server cache)."""
import os, json, re
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

with open("test_resume.txt", "r") as f:
    text = f.read()[:4000]

response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    temperature=0,
    response_format={"type": "json_object"},
    messages=[
        {"role": "system", "content": "You are a precise resume parser. Return only valid JSON."},
        {"role": "user", "content": f"""Extract resume info as JSON with these exact keys:
name, email, phone, location, summary, skills (list of strings),
experience (list of objects with: company, role, start_date, end_date, responsibilities),
education (list of objects with: institution, degree, field, year),
projects (list of objects with: title, description, technologies),
certifications (list of strings), publications (list of strings)

Resume:
{text}"""},
    ],
)

raw = response.choices[0].message.content.strip()
parsed = json.loads(raw)
print(json.dumps(parsed, indent=2))
print("\n✓ Groq extraction successful!")
