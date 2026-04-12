# Quick Start Guide - Upload & Ranking Fixed

## ✅ Status: Ready to Test

Both servers are now running and connected:

### **Backend (API Server)**
- **URL:** http://localhost:3001
- **Status:** ✅ Running
- **Database:** Connected to PostgreSQL (talent_match)
- **Port:** 3001

### **Frontend (Vite Dev Server)**
- **URL:** http://localhost:8080 or http://localhost:8081
- **Status:** ✅ Running
- **Port:** 8080 (or 8081 if 8080 in use)

## 🔄 Complete Upload & Ranking Flow

### **Step 1: Access the App**
```
Open: http://localhost:8080/
or: http://localhost:8081/
```

### **Step 2: Create Job Configuration**
1. Select hiring persona (Startup, MNC, FAANG, Bank, Consulting)
2. Paste job description (min 20 characters)
3. Select role type (Engineering, Product, Data/ML, Design, Sales)
4. Upload resumes (PDF or DOCX files)

### **Step 3: Upload Resumes**
1. Drag & drop or click to browse files
2. Multiple files supported
3. Files displayed in list
4. Click "ANALYSE CANDIDATES" button

### **Step 4: Processing**
1. Shows 3-agent pipeline animation
2. Agent 1: Parsing
3. Agent 2: Normalisation
4. Agent 3: Matching
5. Auto-navigates to ranking when complete

### **Step 5: View Rankings**
1. Click "RANKINGS" link or sidebar
2. Shows all uploaded candidates
3. Filter by:
   - Minimum score (slider)
   - Tier (S, A, B, C)
   - Required skills
   - Search by name

### **Step 6: View Candidate Details**
1. Click on any candidate row
2. Shows:
   - Name & initials
   - Role & experience
   - Match score with progress bar
   - Present skills (green)
   - Missing skills (red)
   - Action buttons (Schedule interview, etc.)

## 🔧 Behind the Scenes

### **File Upload Process**
```
User selects files
    ↓
handleAnalyze() called
    ↓
FormData created with file
    ↓
POST http://localhost:3001/api/upload
    ↓
Backend receives file
    ↓
FastAPI parser processes
    ↓
Candidate data extracted
    ↓
Stored in PostgreSQL
    ↓
Response with candidate ID
    ↓
Navigate to /processing
```

### **Ranking Display Process**
```
Ranking page mounts
    ↓
useEffect triggers
    ↓
GET http://localhost:3001/api/candidates
    ↓
Backend queries database
    ↓
Returns all candidates
    ↓
Frontend maps to display format
    ↓
Renders in ranking page
```

### **Candidate Detail Process**
```
User clicks candidate
    ↓
Navigate to /candidate/:id
    ↓
CandidateDetail useEffect triggers
    ↓
GET http://localhost:3001/api/candidates/:id
    ↓
Backend returns full candidate profile
    ↓
Display skills, experience, etc.
```

## 🗄️ Database Operations

### **On Upload:**
- `candidates` table: Insert new candidate with parsed info
- `candidate_skills` table: Insert extracted skills
- `candidate_experience` table: Insert work history
- `candidate_education` table: Insert education
- `uploaded_resumes` table: Log the upload

### **On Ranking Request:**
- Query `candidates` table
- Join with `candidate_skills` for skills display
- Order by score/created_at
- Return to frontend

### **On Candidate Detail:**
- Query `candidates` by ID
- Join with all related tables (skills, experience, education, projects, etc.)
- Return full profile

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/upload` | Upload resume (processes through AI) |
| GET | `/api/candidates` | Get all candidates |
| GET | `/api/candidates/:id` | Get single candidate |
| GET | `/api/candidates/job-roles` | Get job role distribution |
| GET | `/api/health` | Check API health |
| GET | `/api/jobs` | Get all jobs |
| POST | `/api/matches` | Calculate matches |

## 🚀 Restart Servers

### **If Backend Stops:**
```bash
npm run server
```

### **If Frontend Stops:**
```bash
npm run dev
```

### **If Both Need Restart:**
```bash
# Terminal 1
npm run server

# Terminal 2 (new window)
npm run dev
```

## ⚠️ Troubleshooting

### **"Cannot upload files"**
- Check backend is running: `npm run server`
- Check port 3001 is available
- Check PostgreSQL is running
- Check database credentials in `server/.env`

### **"Ranking page shows mock data"**
- Backend might be down - check terminal
- Database might be empty - upload files first
- Check browser console for errors
- Try page refresh

### **"Candidate not found"**
- ID might be incorrect
- Candidate might have been deleted
- Database connection issue
- Check browser console

### **"Port already in use"**
- Frontend: Kill process on 8080/8081
- Backend: Kill process on 3001
- Or change port in `.env` and restart

## 📝 Test Checklist

- [ ] Backend running on 3001
- [ ] Frontend running on 8080/8081
- [ ] Can access Index page
- [ ] Can upload PDF/DOCX files
- [ ] "ANALYSE CANDIDATES" button enabled
- [ ] Processing page shows animation
- [ ] Ranking page loads
- [ ] Candidates from upload appear in ranking
- [ ] Can click candidate to see details
- [ ] Can filter by score/tier/skills
- [ ] Can search by name

---

**You're all set! The upload and ranking flow is now fully integrated with the backend database.**

Test it out: Open http://localhost:8080/ and upload some resumes!
