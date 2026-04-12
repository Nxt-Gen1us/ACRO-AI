# How to Test Job Role Implementation

## ✅ Database Verification (Just Completed)

We just verified that:
- ✅ `job_role` column exists in candidates table
- ✅ `job_role` column exists in job_descriptions table
- ✅ 16 candidates have job roles assigned
- ✅ 9 jobs have job roles assigned
- ✅ Indexes are created for performance
- ✅ Filtering by role works in database

### Current Distribution:
**Candidates:**
- Frontend Developer: 9 candidates
- Backend Developer: 2 candidates
- Software Developer: 2 candidates
- DevOps Engineer: 2 candidates
- Data Scientist: 1 candidate

**Jobs:**
- Software Developer: 2 jobs
- Data Scientist: 2 jobs
- Frontend Developer: 1 job
- Backend Developer: 1 job
- Full Stack Developer: 1 job
- Mobile Developer: 1 job
- DevOps Engineer: 1 job

## 🧪 Frontend Testing (Do This Now)

### Step 1: Start Your Servers

**Terminal 1 - Backend:**
```bash
cd ai-backend
python -m uvicorn main:app --reload --port 8000
```

**Terminal 2 - Express:**
```bash
cd server
node index.js
```

**Terminal 3 - Frontend:**
```bash
npm run dev
```

### Step 2: Test Job Ranking Page

1. Open your browser to `http://localhost:5173` (or your frontend URL)
2. Navigate to **Job Ranking** page
3. Look for the **"Filter by Job Role"** dropdown (should be visible above the job list)
4. You should see these options:
   - All Job Roles
   - Frontend Developer
   - Backend Developer
   - Data Scientist
   - DevOps Engineer
   - Full Stack Developer
   - Mobile Developer
   - Software Developer

### Step 3: Test Filtering

**Test 1: Filter Jobs by Role**
1. Select "Frontend Developer" from dropdown
2. You should see ONLY 1 job: "Senior Frontend Engineer"
3. Other jobs should be hidden

**Test 2: Match Candidates**
1. With "Frontend Developer" selected
2. Click on "Senior Frontend Engineer" job
3. Click to run matching
4. You should see ONLY 9 candidates (all Frontend Developers)
5. Backend/DevOps/Data Science candidates should NOT appear

**Test 3: Try Different Role**
1. Select "Data Scientist" from dropdown
2. You should see 2 jobs: "ML Engineer" and "Data Scientist"
3. Select one and run matching
4. You should see ONLY 1 candidate (Priya Patel - Data Scientist)
5. Frontend developers should NOT appear in rankings

**Test 4: All Roles**
1. Select "All Job Roles" from dropdown
2. All 9 jobs should be visible
3. When you match, it will still filter by the job's role

### Step 4: Test Upload with Job Role

1. Go to **Orchestrated Upload** page
2. Upload a resume (any PDF/DOCX)
3. Select a job (e.g., "Senior Frontend Engineer")
4. Run the pipeline
5. Check Agent 1 output - you should see `job_role` field
6. The candidate will be assigned "Frontend Developer" role

### Step 5: Verify in Comparison Page

1. Go to **Job Ranking** page
2. Select "Frontend Developer" filter
3. Pick "Senior Frontend Engineer" job
4. Run matching
5. Select 2-3 candidates (checkboxes)
6. Click "COMPARE X CANDIDATES"
7. All compared candidates should have same job role

## 🔍 API Testing (Optional)

### Test 1: Get Candidates by Role
```bash
curl "http://localhost:3001/api/candidates?job_role=Frontend%20Developer"
```
Should return only Frontend Developer candidates.

### Test 2: Get Jobs by Role
```bash
curl "http://localhost:3001/api/jobs?job_role=Data%20Scientist"
```
Should return only Data Scientist jobs.

### Test 3: Get Job Roles List
```bash
curl "http://localhost:3001/api/candidates/job-roles"
```
Should return list of all job roles with counts.

### Test 4: Match with Role Filter
```bash
curl -X POST "http://localhost:8000/api/v1/agent3/match/job/{job_id}/all"
```
Should only match candidates with same job_role as the job.

## 📊 What You Should See

### Before Job Role Implementation:
- ❌ Frontend developers compared against Data Science jobs
- ❌ All candidates shown for every job
- ❌ No way to filter by role
- ❌ Meaningless comparisons across different fields

### After Job Role Implementation:
- ✅ Frontend developers ONLY compared to Frontend jobs
- ✅ Only relevant candidates shown for each job
- ✅ Smart filtering dropdown in UI
- ✅ Meaningful comparisons within same field
- ✅ Better tier rankings (S/A/B/C now meaningful)

## 🐛 Troubleshooting

### "Filter by Job Role" dropdown not showing
- Make sure you restarted the frontend: `npm run dev`
- Clear browser cache (Ctrl+Shift+R)
- Check browser console for errors (F12)

### All candidates still showing for all jobs
- Make sure you restarted the backend: `python -m uvicorn main:app --reload --port 8000`
- Check that migration ran successfully: `node verify-job-roles.js`
- Verify database has job_role data

### Job role is NULL or "Not Set"
- Old candidates may need job roles assigned
- Upload new resumes to test with fresh data
- Or run migration again: `node migrate-job-role.js`

## ✅ Success Criteria

You'll know it's working when:
1. ✅ Dropdown shows job role filter options
2. ✅ Selecting a role filters the job list
3. ✅ Matching only shows candidates with same role
4. ✅ Uploaded resumes get assigned a job role
5. ✅ Comparisons only happen within same role

## 📸 Expected UI Changes

### Job Ranking Page:
```
┌─────────────────────────────────────────┐
│ Filter by Job Role: [Frontend Developer▼]│
├─────────────────────────────────────────┤
│ ✓ Senior Frontend Engineer              │
│   TechCorp                               │
│   Frontend Developer                     │
├─────────────────────────────────────────┤
│ (Other jobs hidden)                      │
└─────────────────────────────────────────┘
```

### Rankings (Frontend Developer job):
```
Rank | Candidate      | Score | Tier | Role
-----|----------------|-------|------|------------------
  1  | Sarah Chen     | 94%   | S    | Frontend Developer
  2  | Alex Rivera    | 87%   | A    | Frontend Developer
  3  | David Kim      | 82%   | A    | Frontend Developer
(Backend/DevOps candidates NOT shown)
```

## 🎯 Quick Verification Checklist

Run this to verify everything:
```bash
cd server
node verify-job-roles.js
```

Then test in UI:
- [ ] Job role dropdown visible
- [ ] Filtering works
- [ ] Matching filters by role
- [ ] Upload assigns role
- [ ] Comparisons within role only

All checked? **You're good to go!** 🚀
