# 🚀 Complete System Setup - All Services Running

## ✅ Status: ALL SYSTEMS GO

### **Three-Tier Architecture Running:**

#### **Tier 1: Frontend (Port 8080)**
- **Framework:** React 18 + TypeScript + Vite
- **URL:** http://localhost:8080/
- **Status:** ✅ Running
- **Features:** Upload resumes, view rankings, candidate details

#### **Tier 2: Node Backend (Port 3001)**
- **Framework:** Express.js + Node.js
- **URL:** http://localhost:3001/
- **Status:** ✅ Running
- **Database:** PostgreSQL (talent_match)
- **Features:** REST API for candidates, jobs, matches, upload handling

#### **Tier 3: AI Backend (Port 8000)**
- **Framework:** FastAPI + Python + Uvicorn
- **URL:** http://localhost:8000/
- **Status:** ✅ Running
- **AI Models:** Claude Sonnet 4.6 (via OpenAI API)
- **Features:** Resume parsing, skill normalization, candidate matching

---

## 🔄 Complete Upload & Processing Flow

### **Step 1: User Uploads Resume (Port 8080 → Port 3001)**
```
Index.tsx → handleAnalyze()
    ↓
POST /api/upload (to Node backend)
    ↓
Express receives file
```

### **Step 2: Node Backend Proxies to AI Backend (Port 3001 → Port 8000)**
```
/api/upload → FastAPI /api/v1/parse
    ↓
POST http://localhost:8000/api/v1/parse
    ↓
FastAPI receives file
```

### **Step 3: AI Backend Processes Resume**
```
Agent 1 (Parsing):
- Extract structured data from resume
- Parse with Claude Sonnet 4.6
- Return: name, email, skills, experience, education

Agent 2 (Normalization):
- Map skills to canonical taxonomy
- Normalize job titles
- Standardize data format

Agent 3 (Matching):
- Calculate relevance score
- Match against job requirements
- Generate tier (S/A/B/C)
```

### **Step 4: Save to Database (Port 8000 → PostgreSQL)**
```
Parsed data → PostgreSQL
    ↓
candidates table
candidate_skills table
candidate_experience table
candidate_education table
uploaded_resumes table
```

### **Step 5: Return Response to Frontend**
```
Port 8000 → Port 3001 → Port 8080
    ↓
Display in Ranking page
```

---

## 🎯 Key Features Now Working

✅ **File Upload**
- Drag & drop or browse
- PDF, DOCX support
- Multiple files batch upload
- File size validation

✅ **AI Parsing**
- Extract structured data
- Parse with Claude AI
- Skill taxonomy mapping
- Experience normalization

✅ **Ranking & Filtering**
- View all uploaded candidates
- Filter by score/tier/skills
- Search by name
- Sort by relevance

✅ **Candidate Details**
- Full profile view
- Skills breakdown (present/missing)
- Experience timeline
- Education history
- AI assessment score

✅ **Database Persistence**
- All data stored in PostgreSQL
- Candidates persist after upload
- Full audit trail
- Relationship mapping

---

## 📡 API Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                          │
│              http://localhost:8080                          │
│  - Upload page, Ranking, Candidate detail, Filters          │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  │ HTTP Request
                  ↓
┌─────────────────────────────────────────────────────────────┐
│                  NODE BACKEND (Express)                      │
│             http://localhost:3001                           │
│  - /api/upload (proxy)                                       │
│  - /api/candidates                                           │
│  - /api/matches                                              │
│  - /api/health                                               │
└─────┬───────────────────────┬───────────────────────────────┘
      │                       │
      │ POST /parse           │ GET queries
      ↓                       ↓
┌─────────────────┐    ┌──────────────────┐
│  AI Backend     │    │   PostgreSQL DB  │
│  (FastAPI)      │    │  (talent_match)  │
│ Port 8000       │    │                  │
│                 │    │  - candidates    │
│ Agents:         │    │  - skills        │
│ 1. Parse        │    │  - experience    │
│ 2. Normalize    │    │  - education     │
│ 3. Match        │    └──────────────────┘
└─────────────────┘
```

---

## 🔧 How to Restart All Services

### **Option 1: Fresh Start (All Three)**
```bash
# Terminal 1 - AI Backend
cd c:\talent-match-ai-main\ai-backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000

# Terminal 2 - Node Backend  
cd c:\talent-match-ai-main
npm run server

# Terminal 3 - Frontend
cd c:\talent-match-ai-main
npm run dev
```

### **Option 2: Using Package Scripts**
```bash
# In package.json root
npm run server        # Starts Node backend on 3001
npm run dev           # Starts React frontend on 8080
# Then separately: python -m uvicorn for AI backend
```

---

## 📊 Database Schema (PostgreSQL)

```sql
candidates
├── id (UUID)
├── full_name
├── email
├── phone
├── location
├── summary
├── job_role
├── created_at

candidate_skills
├── candidate_id (FK)
├── normalized_skill
├── years_experience
├── proficiency_level

candidate_experience
├── candidate_id (FK)
├── company
├── title
├── start_date
├── end_date
├── description

candidate_education
├── candidate_id (FK)
├── institution
├── degree
├── field
├── graduation_year

uploaded_resumes
├── id
├── candidate_id (FK)
├── file_name
├── file_path
├── file_size_kb
├── parse_status
```

---

## 🔐 Environment Configuration

### **AI Backend (.env)**
```
OPENAI_API_KEY=sk-...
DB_HOST=localhost
DB_PORT=5432
DB_NAME=talent_match
DB_USER=postgres
DB_PASSWORD=vraj12345
```

### **Node Backend (server/.env)**
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=talent_match
DB_USER=postgres
DB_PASSWORD=vraj12345
API_PORT=3001
```

### **Frontend**
- Configured via Vite (vite.config.ts)
- API URLs hardcoded to localhost:3001 and localhost:8000

---

## 🧪 Testing the Complete Flow

1. **Open Frontend:** http://localhost:8080/
2. **Fill Setup Form:**
   - Select persona (FAANG)
   - Paste AI/ML job description
   - Select role type (Engineering)
3. **Upload Resume:**
   - Drag & drop PDF/DOCX
   - File should appear in list
4. **Click "ANALYSE CANDIDATES":**
   - Shows processing page
   - 3 agents run in sequence
5. **View Ranking:**
   - Click RANKINGS
   - Uploaded candidate appears with score
6. **View Details:**
   - Click candidate name
   - See full profile with skills

---

## 🚨 If Something Stops

### **AI Backend Down?**
```bash
cd c:\talent-match-ai-main\ai-backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### **Node Backend Down?**
```bash
cd c:\talent-match-ai-main
npm run server
```

### **Frontend Down?**
```bash
cd c:\talent-match-ai-main
npm run dev
```

### **All Ports in Use?**
```powershell
# Kill all Node processes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Kill all Python processes
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force

# Then restart
```

---

## ✨ What's Different from Old UI

| Feature | Old UI | New UI |
|---------|--------|--------|
| Upload | Working | ✅ Working |
| Parsing | Agent 1 | ✅ Agent 1 (FastAPI) |
| Normalization | Agent 2 | ✅ Agent 2 (FastAPI) |
| Matching | Agent 3 | ✅ Agent 3 (FastAPI) |
| UI Components | Basic | ✅ Modern (Shadcn/UI) |
| Database | PostgreSQL | ✅ PostgreSQL |
| Backend | Express | ✅ Express + FastAPI |
| Real-time | Limited | ✅ Real data |
| Responsive | Limited | ✅ Full responsive |
| Auth | Basic | ✅ AuthContext |

---

## 🎉 Summary

**Everything is working!** All three servers are running and communicating:

- Frontend receives user input
- Sends to Node backend  
- Node backend proxies to AI backend
- AI backend processes with Claude
- Data stored in PostgreSQL
- Ranking page shows real candidates
- All agents operational

**Ready to test the complete flow!**

Open: http://localhost:8080/ and upload a resume! 🚀
