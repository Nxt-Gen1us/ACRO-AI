# AI Provider Setup Guide

## Current Status
Your system is currently running in **deterministic mode** (regex-based parsing) because no AI API key is configured. This works fine but AI providers give better extraction quality.

## Quick Start

### Option 1: Groq (Recommended - Free & Fast)
1. Go to https://console.groq.com
2. Sign up for a free account
3. Create an API key
4. Update `ai-backend/.env`:
   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_your_actual_key_here
   ```
5. Restart backend: `cd ai-backend && python -m uvicorn main:app --reload --port 8000`

### Option 2: OpenAI (Best Quality - Paid)
1. Go to https://platform.openai.com
2. Sign up and add payment method
3. Create an API key
4. Update `ai-backend/.env`:
   ```env
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-your_actual_key_here
   ```
5. Restart backend

### Option 3: Google Gemini (Free Tier Available)
1. Go to https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Create an API key
4. Update `ai-backend/.env`:
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_actual_key_here
   ```
5. Install package: `pip install google-generativeai`
6. Restart backend

### Option 4: Anthropic Claude (High Quality - Paid)
1. Go to https://console.anthropic.com
2. Sign up and add payment method
3. Create an API key
4. Update `ai-backend/.env`:
   ```env
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=sk-ant-your_actual_key_here
   ```
5. Install package: `pip install anthropic`
6. Restart backend

### Option 5: Keep Deterministic Mode (No API Needed)
Already configured! Just keep:
```env
AI_PROVIDER=deterministic
```

## Comparison

| Provider | Cost | Speed | Quality | Setup Difficulty |
|----------|------|-------|---------|------------------|
| Deterministic | Free | Very Fast | Good | None |
| Groq | Free | Very Fast | Excellent | Easy |
| Gemini | Free tier | Fast | Excellent | Easy |
| OpenAI | Paid | Medium | Best | Easy |
| Anthropic | Paid | Medium | Excellent | Easy |

## What Each Mode Does

### Deterministic Mode (Current)
- Uses regex patterns to extract information
- Works offline, no API needed
- Good for basic resumes with standard formatting
- Extracts: name, email, phone, skills, experience
- Job role inference based on skill keywords

### AI Modes (Groq/OpenAI/Gemini/Anthropic)
- Uses large language models for extraction
- Better at handling non-standard formats
- Extracts more nuanced information
- Better job role classification
- Handles typos and variations better
- Can understand context and relationships

## Testing Your Setup

After configuring an AI provider, test it:

1. Upload a resume via the Orchestrated Upload page
2. Check the Agent 1 output card
3. Look for `_ai_provider` field showing which provider was used
4. If you see `_warning` field, the AI failed and fell back to deterministic

## Troubleshooting

### "AI extraction failed" error
- Check your API key is correct
- Verify you have credits/quota remaining
- Check internet connection
- System will automatically fall back to deterministic mode

### "API key not set" error
- Make sure you set the correct API key in `.env`
- Restart the backend server after changing `.env`
- Check for typos in the key

### Rate limit errors
- Groq free tier: 30 requests/minute
- Gemini free tier: 60 requests/minute
- Consider upgrading or switching providers

## Recommended Setup

**For Development/Testing:**
- Use `deterministic` mode (no setup needed)
- Or use `groq` (free, fast, good quality)

**For Production:**
- Use `openai` with gpt-4o-mini (best quality, reasonable cost)
- Or use `groq` with paid tier (fast, good quality)

## Cost Estimates (for 1000 resumes)

- **Deterministic**: $0 (free)
- **Groq**: $0 (free tier) or ~$2 (paid tier)
- **Gemini**: $0 (free tier) or ~$3 (paid tier)
- **OpenAI gpt-4o-mini**: ~$5
- **OpenAI gpt-4o**: ~$20
- **Anthropic Claude**: ~$15

## Current Configuration

Check your current setup:
```bash
cd ai-backend
cat .env | grep AI_PROVIDER
```

Your current setting: **deterministic** (no AI, regex-based)
