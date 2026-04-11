# 🚀 TalentMatch AI - Resume Processing System

A complete end-to-end AI-powered resume processing system with 3 intelligent agents that parse, normalize, and match resumes to job requirements.

## ⚡ Quick Start

### Windows
```bash
setup.bat
```

### Mac/Linux
```bash
chmod +x setup.sh
./setup.sh
```

Then start the services and visit http://localhost:8080/orchestrated

**[👉 Read START_HERE.md for detailed instructions](START_HERE.md)**

---

## 🎯 What It Does

### 1️⃣ **Agent 1: Resume Parser**
- Extracts text from PDF, DOCX, DOC, TXT
- Parses: name, email, skills, experience, education, projects, certifications
- Uses Groq LLM for intelligent extraction
- Handles multi-column layouts and creative designs

### 2️⃣ **Agent 2: Skill Normalizer**
- Maps raw skills to canonical taxonomy
- Handles synonyms (JS→JavaScript, K8s→Kubernetes)
- Infers higher-level skills (TensorFlow+PyTorch→Deep Learning)
- Flags unknown skills for review

### 3️⃣ **Agent 3: Job Matcher**
- Semantic skill-to-job matching
- Weighted scoring (required 70%, preferred 30%)
- Experience depth weighting
- Gap analysis with upskilling recommendations
- Tier classification (S/A/B/C)

---

## 🎨 Features

✅ **Orchestrated Upload** - Upload single or bulk resumes (up to 50)
✅ **Card-Based Results** - See all agent outputs in one place
✅ **Job Ranking** - Rank all candidates for a job
✅ **Best Match** - Automatic recommendation with trophy icon
✅ **Comparison** - Side-by-side analysis of up to 3 candidates
✅ **Skill Matrix** - Visual required/preferred skills breakdown
✅ **Gap Analysis** - Identify missing skills and learning paths
✅ **Batch Processing** - Concurrent processing with retry logic
✅ **Error Handling** - Graceful degradation with partial results
✅ **Diagnostics** - System health check page

---

## 📊 System Architecture

```
Frontend (React)
    ↓
Node.js API + FastAPI Backend
    ├── Agent 1: Parser
    ├── Agent 2: Normalizer
    ├── Agent 3: Matcher
    └── Orchestrator
    ↓
PostgreSQL Database
```

---

## 🚀 Getting Started

### Prerequisites
- PostgreSQL
- Python 3.8+
- Node.js 16+
- npm or yarn

### Installation

1. **Run setup script** (recommended)
   ```bash
   # Windows
   setup.bat
   
   # Mac/Linux
   chmod +x setup.sh
   ./setup.sh
   ```

2. **Or manual setup**
   ```bash
   # Create database
   createdb talentmatch
   psql -d talentmatch -f server/schema.sql
   psql -d talentmatch -f server/seed.sql
   
   # Install dependencies
   npm install
   cd ai-backend && pip install -r requirements.txt && cd ..
   ```

3. **Start services** (4 terminals)
   ```bash
   # Terminal 1: Node.js API
   node server/index.js
   
   # Terminal 2: FastAPI
   cd ai-backend && python -m uvicorn main:app --reload --port 8000
   
   # Terminal 3: Frontend
   npm run dev
   
   # Terminal 4: PostgreSQL (if not running as service)
   # Already running on most systems
   ```

4. **Verify**
   - Open http://localhost:8080/diagnostics
   - All checks should be green ✅

5. **Upload resume**
   - Go to http://localhost:8080/orchestrated
   - Upload a resume
   - Click "RUN FULL PIPELINE"

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [START_HERE.md](START_HERE.md) | **Quick start guide** (read this first!) |
| [COMPLETE_SETUP.md](COMPLETE_SETUP.md) | Detailed setup instructions |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Common issues and fixes |
| [VISUAL_GUIDE.md](VISUAL_GUIDE.md) | System architecture diagrams |
| [SYSTEM_READY.md](SYSTEM_READY.md) | Complete implementation summary |
| [QUICK_START.md](QUICK_START.md) | Quick reference guide |

---

## 🎯 Usage Workflows

### Workflow 1: Upload & Process
1. Go to `/orchestrated`
2. Upload resumes
3. Click "RUN FULL PIPELINE"
4. View results in cards

### Workflow 2: Rank Candidates
1. Go to `/job-ranking`
2. Select a job
3. View ranked leaderboard
4. See best match highlighted

### Workflow 3: Compare Candidates
1. Select up to 3 candidates
2. Click "COMPARE"
3. View side-by-side comparison
4. See skill matrix and recommendations

---

## 🔧 API Endpoints

### Orchestrated Processing
```
POST /api/v1/process/orchestrated
  - Runs all 3 agents sequentially
  - Accepts up to 50 resume files
  - Optional job IDs for matching
```

### Agent 1 (Parser)
```
POST /api/v1/parse              - Single resume
POST /api/v1/parse/batch        - Batch upload
GET  /api/v1/health             - Health check
```

### Agent 2 (Normalizer)
```
POST /api/v1/agent2/normalize/{candidate_id}
POST /api/v1/agent2/normalize/batch/all
```

### Agent 3 (Matcher)
```
POST /api/v1/agent3/match
POST /api/v1/agent3/match/job/{job_id}/all
GET  /api/v1/agent3/leaderboard/{job_id}
GET  /api/v1/agent3/matches/{candidate_id}
```

---

## 🛠️ Technology Stack

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- React Router
- React Query

### Backend
- FastAPI (Python)
- Express.js (Node.js)
- PostgreSQL
- SQLAlchemy ORM

### AI/ML
- Groq LLM (llama-3.3-70b-versatile)
- Sentence Transformers (all-MiniLM-L6-v2)
- ChromaDB (vector store)

---

## 📊 Performance

- **Concurrent Processing**: 3 workers
- **Batch Size**: Up to 50 resumes
- **Timeout**: 120 seconds per resume
- **Retry Logic**: 2 retries with exponential backoff
- **Typical Time**: 10-30 seconds per resume

---

## 🐛 Troubleshooting

### "Candidate not found"
→ Run database setup: `psql -d talentmatch -f server/schema.sql`

### "Failed to fetch"
→ Make sure FastAPI is running: `cd ai-backend && python -m uvicorn main:app --reload --port 8000`

### "Connection refused"
→ Make sure PostgreSQL is running

### "Module not found"
→ Install dependencies: `pip install -r requirements.txt`

**[👉 See TROUBLESHOOTING.md for more help](TROUBLESHOOTING.md)**

---

## ✅ Verification Checklist

- [ ] Database created and seeded
- [ ] Dependencies installed
- [ ] Environment variables set
- [ ] PostgreSQL running
- [ ] Node.js server running (port 3001)
- [ ] FastAPI running (port 8000)
- [ ] Frontend running (port 8080)
- [ ] Diagnostics page shows all green ✅
- [ ] Can upload resume successfully
- [ ] Can see results in cards
- [ ] Can view rankings
- [ ] Can compare candidates

---

## 📁 Project Structure

```
talent-match-ai-main/
├── ai-backend/              # FastAPI Backend
│   ├── agents/              # 3 AI Agents
│   ├── api/                 # API Routes
│   └── db/                  # Database
├── server/                  # Node.js API
│   ├── routes/              # Express Routes
│   └── schema.sql           # Database Schema
├── src/                     # React Frontend
│   ├── pages/               # Page Components
│   └── components/          # UI Components
├── setup.sh                 # Auto-setup (Mac/Linux)
├── setup.bat                # Auto-setup (Windows)
└── START_HERE.md            # Quick start guide
```

---

## 🎓 How It Works

### Data Flow
```
Resume Upload
    ↓
Agent 1: Parse Resume
    ↓
Agent 2: Normalize Skills
    ↓
Agent 3: Match to Jobs
    ↓
Display Results
    ↓
View Rankings & Comparisons
```

### Scoring Formula
```
Base Score = (Required Match % × 70) + (Preferred Match % × 30)
Final Score = Base Score + Experience Boost (max 100)
Tier = S (90-100) | A (80-89) | B (70-79) | C (<70)
```

---

## 🎉 Features Highlight

### 🎯 Intelligent Matching
- Semantic similarity (not just keywords)
- Weighted scoring
- Experience consideration
- Gap analysis

### 🔄 Robust Orchestration
- Sequential agent execution
- Concurrent batch processing
- Retry logic with backoff
- Graceful degradation

### 📊 Rich Results
- Card-based UI
- All agent outputs visible
- Expandable details
- Status indicators

### 🏆 Best Match Recommendation
- Automatic identification
- Prominent display
- Score breakdown
- Tier classification

---

## 📞 Support

1. Check [START_HERE.md](START_HERE.md) for quick start
2. Visit `/diagnostics` page for system health
3. Check browser console (F12) for errors
4. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues

---

## 📝 License

This project is part of the TalentMatch AI system.

---

## 🚀 Next Steps

1. **Read** [START_HERE.md](START_HERE.md)
2. **Run** setup script
3. **Start** all services
4. **Upload** your first resume
5. **Explore** the features

---

**System Status**: ✅ **COMPLETE AND READY**

**Version**: 1.0.0

**Last Updated**: 2024

---

**Happy matching! 🎯**
