"""Debug the raw LLM response."""
import os, json, re
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

with open("test_resume.txt", "r") as f:
    text = f.read()[:4000]

response = client.chat.completions.create(
    model="gpt-4o-mini",
    temperature=0,
    response_format={"type": "json_object"},
    messages=[
        {"role": "system", "content": "You are a resume parser. Return only valid JSON."},
        {"role": "user", "content": f"""Extract resume info as JSON with keys:
name, email, phone, location, summary, skills (list),
experience (list of: company, role, start_date, end_date, responsibilities),
education (list of: institution, degree, field, year),
projects (list of: title, description, technologies),
certifications (list), publications (list)

Resume:
{text}"""},
    ],
)

raw = response.choices[0].message.content
print("RAW RESPONSE:")
print(repr(raw[:300]))
print("\nPARSED:")
parsed = json.loads(raw)
print(json.dumps(parsed, indent=2))
