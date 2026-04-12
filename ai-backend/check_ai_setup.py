#!/usr/bin/env python3
"""
Quick script to check AI provider configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()

def check_setup():
    print("=" * 60)
    print("AI Provider Configuration Check")
    print("=" * 60)
    print()
    
    provider = os.getenv("AI_PROVIDER", "deterministic").lower()
    print(f"Current AI Provider: {provider.upper()}")
    print()
    
    if provider == "deterministic":
        print("✓ Deterministic mode (regex-based)")
        print("  - No API key needed")
        print("  - Works offline")
        print("  - Good for basic resumes")
        print()
        print("To use AI parsing, set AI_PROVIDER to: groq, openai, gemini, or anthropic")
        print("See AI_PROVIDER_SETUP.md for instructions")
    
    elif provider == "groq":
        api_key = os.getenv("GROQ_API_KEY", "")
        if api_key and api_key != "your_groq_api_key_here":
            print("✓ Groq API key configured")
            print(f"  Key: {api_key[:10]}...{api_key[-4:]}")
            print("  - Free tier available")
            print("  - Very fast")
            print("  - Good quality")
        else:
            print("✗ Groq API key NOT configured")
            print("  Get your key at: https://console.groq.com")
            print("  Then set GROQ_API_KEY in .env")
    
    elif provider == "openai":
        api_key = os.getenv("OPENAI_API_KEY", "")
        if api_key and api_key.startswith("sk-"):
            print("✓ OpenAI API key configured")
            print(f"  Key: {api_key[:10]}...{api_key[-4:]}")
            print("  - Best quality")
            print("  - Paid service")
        else:
            print("✗ OpenAI API key NOT configured")
            print("  Get your key at: https://platform.openai.com")
            print("  Then set OPENAI_API_KEY in .env")
    
    elif provider == "gemini":
        api_key = os.getenv("GEMINI_API_KEY", "")
        if api_key:
            print("✓ Gemini API key configured")
            print(f"  Key: {api_key[:10]}...{api_key[-4:]}")
            print("  - Free tier available")
            print("  - Fast")
            print("  - Good quality")
        else:
            print("✗ Gemini API key NOT configured")
            print("  Get your key at: https://makersuite.google.com/app/apikey")
            print("  Then set GEMINI_API_KEY in .env")
    
    elif provider == "anthropic":
        api_key = os.getenv("ANTHROPIC_API_KEY", "")
        if api_key and api_key.startswith("sk-ant-"):
            print("✓ Anthropic API key configured")
            print(f"  Key: {api_key[:10]}...{api_key[-4:]}")
            print("  - High quality")
            print("  - Paid service")
        else:
            print("✗ Anthropic API key NOT configured")
            print("  Get your key at: https://console.anthropic.com")
            print("  Then set ANTHROPIC_API_KEY in .env")
    
    else:
        print(f"⚠ Unknown provider: {provider}")
        print("  Valid options: deterministic, groq, openai, gemini, anthropic")
    
    print()
    print("=" * 60)
    print()
    
    # Check database config
    print("Database Configuration:")
    db_host = os.getenv("DB_HOST", "localhost")
    db_name = os.getenv("DB_NAME", "talent_match")
    db_user = os.getenv("DB_USER", "postgres")
    print(f"  Host: {db_host}")
    print(f"  Database: {db_name}")
    print(f"  User: {db_user}")
    print()

if __name__ == "__main__":
    check_setup()
