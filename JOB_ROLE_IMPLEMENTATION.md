# Job Role Categorization Implementation

## Overview
Implemented job role categorization system to ensure candidates are only compared and ranked against jobs in the same field (e.g., Frontend Developer, Backend Developer, Data Scientist, etc.).

## Changes Made

### 1. Database Schema Updates (`server/schema.sql`)
- Added `job_role VARCHAR(255)` column to `candidates` table
- Added `job_role VARCHAR(255)` column to `job_descriptions` table
- Created indexes on both `job_role` columns for performance
- Updated sample data to include job_role

### 2. Migration Script (`server/migrations/add_job_role.sql`)
- Created migration to add job_role columns to existing databases
- Automatically infers job_role for existing candidates based on their skills
- Automatically infers job_role for existing jobs based on title
- Includes verification queries

**To run migration:**
```bash
psql -U postgres -d talent_match -f server/migrations/add_job_role.sql
```

### 3. Backend - Parser Agent (`ai-backend/agents/parser_agent.py`)
- Updated `EXTRACTION_PROMPT` to extract job_role from resume
- Added heuristic-based job_role inference in `_regex_extract()` fallback
- Job roles detected: Frontend Developer, Backend Developer, Full Stack Developer, Data Scientist, DevOps Engineer, QA Engineer, Mobile Developer

### 4. Backend - Database Layer (`ai-backend/db/postgres.py`)
- Updated `save_candidate()` to save job_role field
- Defaults to "Software Developer" if not specified

### 5. Backend - Orchestrator (`ai-backend/api/orchestrator_routes.py`)
- Updated `_get_all_jobs()` to include job_role
- Modified resume processing to assign job_role from selected job description
- Added job_role to Agent 1 output card

### 6. Backend - Matching Routes (`ai-backend/api/matching_routes.py`)
- Updated `_get_candidate_profile()` to include job_role
- Updated `_get_job()` to include job_role
- Modified `match_all_for_job()` to filter candidates by matching job_role
- Updated `get_job_leaderboard()` to only show candidates with matching job_role
- Candidates with NULL job_role are included in all matches (backward compatibility)

### 7. Backend - API Routes
**Candidates (`server/routes/candidates.js`):**
- Added job_role parameter to GET /api/candidates (filter by role)
- Added GET /api/candidates/job-roles endpoint (list unique roles)
- Updated POST /api/candidates to accept job_role

**Jobs (`server/routes/jobs.js`):**
- Added job_role parameter to GET /api/jobs (filter by role)
- Added GET /api/jobs/job-roles endpoint (list unique roles)
- Updated POST /api/jobs to accept job_role

### 8. Frontend - Job Ranking Page (`src/pages/JobRanking.tsx`)
- Added job role filter dropdown
- Fetches unique job roles from API
- Filters job list by selected role
- Displays job_role badge on job cards

## How It Works

### Resume Upload Flow:
1. HR uploads resumes with a job description
2. Parser Agent (Agent 1) extracts candidate info and infers job_role from skills/experience
3. If job description has job_role, it overrides the inferred role
4. Candidate is saved with job_role field

### Matching Flow:
1. When matching candidates to a job, system filters candidates by job_role
2. Only candidates with matching job_role (or NULL) are considered
3. Rankings and comparisons only show candidates from the same field

### Smart Filtering:
1. Job Ranking page shows job role filter dropdown
2. HR can select specific role (e.g., "Frontend Developer")
3. Only jobs for that role are displayed
4. When job is selected, only candidates with matching role are ranked

## Job Role Categories
- Frontend Developer
- Backend Developer
- Full Stack Developer
- Data Scientist
- DevOps Engineer
- QA Engineer
- Mobile Developer
- Software Developer (default/fallback)

## API Endpoints Added/Modified

### New Endpoints:
- `GET /api/candidates/job-roles` - List unique candidate job roles with counts
- `GET /api/jobs/job-roles` - List unique job roles with counts

### Modified Endpoints:
- `GET /api/candidates?job_role=Frontend Developer` - Filter candidates by role
- `GET /api/jobs?job_role=Data Scientist` - Filter jobs by role
- `POST /api/v1/agent3/match/job/{job_id}/all` - Now filters by job_role
- `GET /api/v1/agent3/leaderboard/{job_id}` - Now filters by job_role

## Testing

1. **Run Migration:**
   ```bash
   cd server
   psql -U postgres -d talent_match -f migrations/add_job_role.sql
   ```

2. **Restart Services:**
   ```bash
   # Backend
   cd ai-backend
   python -m uvicorn main:app --reload --port 8000
   
   # Express Server
   cd server
   node index.js
   
   # Frontend
   npm run dev
   ```

3. **Test Flow:**
   - Upload resumes via Orchestrated Upload page
   - Check that candidates have job_role assigned
   - Go to Job Ranking page
   - Use job role filter to see only specific roles
   - Verify rankings only show candidates from same role

## Benefits

1. **Accurate Comparisons:** Frontend developers only compared to frontend jobs
2. **Better Rankings:** Tier S/A/B/C now meaningful within same field
3. **Efficient Filtering:** HR can quickly find candidates for specific roles
4. **Scalability:** System can handle multiple job categories simultaneously
5. **Backward Compatible:** Existing candidates with NULL job_role still work

## Future Enhancements

1. Add job role to candidate profile page
2. Show job role distribution analytics on dashboard
3. Allow manual job role override by HR
4. Add more granular sub-categories (e.g., "Senior Frontend Developer")
5. Machine learning-based job role classification
