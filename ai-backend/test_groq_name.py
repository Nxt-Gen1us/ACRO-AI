#!/usr/bin/env python3
"""Test Groq API for name extraction"""
import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

test_resume = """
Anupam Society Part-1A-33
Ahmedabad, Gujarat 380015
Contact Information

Vraj Gandhi
Email: vrajgandhi06@gmail.com
Phone: +91 9876543210

PROFESSIONAL SUMMARY
Full Stack Developer with 3 years of experience

SKILLS
Python, JavaScript, React, Node.js, MongoDB, PostgreSQL

EXPERIENCE
Senior Developer at Tech Corp
2023 - Present
"""

prompt = """Extract the person's full name from this resume. 
IMPORTANT: Return ONLY the person's actual name (e.g., "Vraj Gandhi"), 
NOT words like "Contact", "Resume", "CV", or address text like "Anupam Society".

Resume:
""" + test_resume

try:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        temperature=0,
        messages=[
            {"role": "system", "content": "You are a precise resume parser."},
            {"role": "user", "content": prompt},
        ],
    )
    
    extracted_name = response.choices[0].message.content.strip()
    print(f"✓ Groq API working!")
    print(f"  Extracted name: {extracted_name}")
    print(f"  Expected: Vraj Gandhi")
    print(f"  Match: {'✓ PASS' if 'Vraj Gandhi' in extracted_name else '✗ FAIL'}")
    
except Exception as e:
    print(f"✗ Groq API error: {e}")
