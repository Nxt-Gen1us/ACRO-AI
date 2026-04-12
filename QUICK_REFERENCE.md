# Quick Reference Card

## Current Status
✅ System is running in **DETERMINISTIC MODE** (regex-based, no AI API needed)  
✅ Job role categorization is **ACTIVE**  
✅ Database migration **COMPLETED**

## Check Your Setup
```bash
cd ai-backend
python check_ai_setup.py
```

## Start Servers
```bash
# Terminal 1 - Backend
cd ai-backend
python -m uvicorn main:app --reload --port 8000

# Terminal 2 - Express
cd server
node index.js

# Terminal 3 - Frontend
npm run dev
```

## Upgrade to AI Mode (Optional)

### Groq (Free, Recommended)
1. Get key: https://console.groq.com
2. Edit `ai-backend/.env`:
   ```
   AI_PROVIDER=groq
   GROQ_API_KEY=your_key_here
   ```
3. Restart backend

### OpenAI (Paid, Best Quality)
1. Get key: https://platform.openai.com
2. Edit `ai-backend/.env`:
   ```
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-your_key_here
   ```
3. Restart backend

## Test Job Role Feature
1. Go to Job Ranking page
2. Use "Filter by Job Role" dropdown
3. Select a job role (e.g., Frontend Developer)
4. Only jobs for that role will show
5. Rankings will only show matching candidates

## Files to Know
- `ai-backend/.env` - AI provider configuration
- `server/.env` - Database configuration
- `AI_PROVIDER_SETUP.md` - Detailed AI setup guide
- `SETUP_SUMMARY.md` - Complete system overview

## Quick Commands
```bash
# Check AI setup
cd ai-backend && python check_ai_setup.py

# Re-run migration (if needed)
cd server && node migrate-job-role.js

# View environment
cd ai-backend && cat .env
```

## Support
- AI Provider: See `AI_PROVIDER_SETUP.md`
- Job Roles: See `JOB_ROLE_IMPLEMENTATION.md`
- Full Setup: See `SETUP_SUMMARY.md`
