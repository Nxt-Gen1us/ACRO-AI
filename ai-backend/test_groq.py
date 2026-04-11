import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Say: Groq is working!"}],
    max_tokens=20,
)
print(response.choices[0].message.content)
print("Status: OK — key is valid and has quota")
