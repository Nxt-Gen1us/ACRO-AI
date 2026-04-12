# Test Upload Flow - Step by Step

## Current Issue
When you upload a resume, it doesn't immediately show in Job Ranking page.

## Root Cause Analysis

### What Happens During Upload:
1. ✅ Resume is parsed (Agent 1)
2. ✅ Skills are normalized (Agent 2)  
3. ✅ Candidate is matched against selected job (Agent 3)
4. ✅ Candidate is saved to database with job_role
5. ✅ Match is saved to candidate_matches table

### What Happens in Job Ranking Page:
1. User selects a job
2. System calls `/api/v1/agent3/match/job/{job_id}/all` (triggers matching)
3. System calls `/api/v1/agent3/leaderboard/{job_id}` (gets rankings)
4. Leaderboard query filters by: `WHERE cm.job_id = :id AND (c.job_role = :job_role OR c.job_role IS NULL)`

### The Problem:
**If the uploaded candidate's job_role doesn't match the selected job's job_role, they won't appear!**

## Example Scenario

### Scenario 1: Upload WITHOUT selecting a job
```
1. User uploads "Frontend Developer Resume.pdf"
2. NO job selected
3. Parser infers job_role = "Frontend Developer" (from skills)
4. Agent 3 matches against... NOTHING (no job selected)
5. Candidate saved with job_role = "Frontend Developer"
6. NO match record created

Result: Candidate exists but has NO matches
→ Won't show in ANY job ranking until manually matched
```

### Scenario 2: Upload WITH wrong job selected
```
1. User uploads "Frontend Developer Resume.pdf"
2. User selects "Data Scientist" job
3. Candidate gets job_role = "Data Scientist" (from selected job)
4. Agent 3 matches against Data Scientist job
5. Match score = 0% (wrong skills)
6. Match saved with score = 0%

Result: Candidate shows in Data Scientist rankings with 0% score
→ Won't show in Frontend Developer rankings (wrong job_role)
```

### Scenario 3: Upload WITH correct job selected ✅
```
1. User uploads "Frontend Developer Resume.pdf"
2. User selects "Senior Frontend Engineer" job
3. Candidate gets job_role = "Frontend Developer" (from selected job)
4. Agent 3 matches against Frontend job
5. Match score = 85% (good match!)
6. Match saved with score = 85%

Result: Candidate shows in Frontend rankings with 85% score ✅
```

## The Fix

### Option 1: Always Match After Upload (IMPLEMENTED)
When you click a job in Job Ranking page, it automatically triggers matching for ALL candidates with matching job_role.

**Code change in JobRanking.tsx:**
```tsx
const loadRankings = async (jobId: string) => {
  // This now triggers matching for candidates with matching job_role
  await fetch(`http://localhost:8000/api/v1/agent3/match/job/${jobId}/all`, {
    method: "POST",
  });
  
  // Then loads the rankings
  const res = await fetch(`http://localhost:8000/api/v1/agent3/leaderboard/${jobId}`);
  // ...
};
```

### Option 2: Smart Job Role Assignment (ALREADY IMPLEMENTED)
When uploading with a job selected, candidate gets that job's role:

**Code in orchestrator_routes.py:**
```python
if selected_job and selected_job.get("job_role"):
    parsed["job_role"] = selected_job["job_role"]
```

## How to Test

### Test 1: Upload with Job Selected
1. Go to Orchestrated Upload page
2. **SELECT "Senior Frontend Engineer" job FIRST**
3. Upload a Frontend Developer resume
4. Wait for processing
5. Go to Job Ranking page
6. Select "Frontend Developer" filter
7. Click "Senior Frontend Engineer" job
8. **NEW CANDIDATE SHOULD APPEAR** ✅

### Test 2: Upload without Job Selected
1. Go to Orchestrated Upload page
2. **DON'T select any job**
3. Upload a Frontend Developer resume
4. Wait for processing
5. Go to Job Ranking page
6. Select "Frontend Developer" filter
7. Click "Senior Frontend Engineer" job
8. System will match the candidate
9. **CANDIDATE SHOULD NOW APPEAR** ✅

### Test 3: Verify Existing Candidates
1. Go to Job Ranking page
2. Select "Backend Developer" filter
3. Click "Backend Engineer Go" job
4. Should see Shivam Shukla and Priya Sharma
5. If they have 0% scores, they were matched against wrong job
6. Clicking the job will re-match them ✅

## Quick Fix for Existing 0% Matches

Run this to re-match ALL candidates properly:
```bash
curl -X POST "http://localhost:8000/api/v1/agent3/match/all/all"
```

Or use the batch file:
```bash
fix-zero-matches.bat
```

## User Instructions

### For Best Results When Uploading:
1. ✅ Always select the target job BEFORE uploading
2. ✅ Make sure the job matches the resume type
3. ✅ Upload resumes one job at a time

### If Candidates Don't Show:
1. Go to Job Ranking page
2. Select the appropriate job role filter
3. Click on a job
4. System will automatically match and show candidates

## Summary

The issue is NOT that candidates aren't being created - they are!
The issue is that they need to be matched against the RIGHT job with the RIGHT job_role.

**Fix applied:** Job Ranking page now automatically triggers matching when you select a job, so newly uploaded candidates will appear immediately.
