-- Migration: Add job_role column to candidates and job_descriptions tables
-- Run this to update existing database

-- Add job_role to candidates table
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS job_role VARCHAR(255);

-- Add job_role to job_descriptions table
ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS job_role VARCHAR(255);

-- Create indexes for job_role
CREATE INDEX IF NOT EXISTS idx_candidates_job_role ON candidates(job_role);
CREATE INDEX IF NOT EXISTS idx_jobs_job_role ON job_descriptions(job_role);

-- Update existing candidates with default job_role based on their skills
UPDATE candidates c
SET job_role = CASE
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(react|vue|angular|frontend|css|html)%'
    ) THEN 'Frontend Developer'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(node|django|flask|backend|api|database)%'
    ) THEN 'Backend Developer'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(full stack|fullstack|mern|mean)%'
    ) THEN 'Full Stack Developer'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(data science|machine learning|ml|ai|tensorflow|pytorch)%'
    ) THEN 'Data Scientist'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(devops|kubernetes|docker|ci/cd|jenkins|terraform)%'
    ) THEN 'DevOps Engineer'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(qa|testing|selenium|test automation|quality assurance)%'
    ) THEN 'QA Engineer'
    WHEN EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND LOWER(cs.normalized_skill) SIMILAR TO '%(mobile|android|ios|react native|flutter|swift|kotlin)%'
    ) THEN 'Mobile Developer'
    ELSE 'Software Developer'
END
WHERE job_role IS NULL;

-- Update existing jobs with inferred job_role based on title
UPDATE job_descriptions
SET job_role = CASE
    WHEN LOWER(title) LIKE '%frontend%' OR LOWER(title) LIKE '%front-end%' OR LOWER(title) LIKE '%react%' OR LOWER(title) LIKE '%vue%' THEN 'Frontend Developer'
    WHEN LOWER(title) LIKE '%backend%' OR LOWER(title) LIKE '%back-end%' THEN 'Backend Developer'
    WHEN LOWER(title) LIKE '%full stack%' OR LOWER(title) LIKE '%fullstack%' THEN 'Full Stack Developer'
    WHEN LOWER(title) LIKE '%data scientist%' OR LOWER(title) LIKE '%data science%' OR LOWER(title) LIKE '%ml engineer%' THEN 'Data Scientist'
    WHEN LOWER(title) LIKE '%devops%' OR LOWER(title) LIKE '%sre%' OR LOWER(title) LIKE '%site reliability%' THEN 'DevOps Engineer'
    WHEN LOWER(title) LIKE '%qa%' OR LOWER(title) LIKE '%quality%' OR LOWER(title) LIKE '%test%' THEN 'QA Engineer'
    WHEN LOWER(title) LIKE '%mobile%' OR LOWER(title) LIKE '%android%' OR LOWER(title) LIKE '%ios%' THEN 'Mobile Developer'
    ELSE 'Software Developer'
END
WHERE job_role IS NULL;

-- Verify the migration
SELECT 'Migration completed successfully!' as status;
SELECT job_role, COUNT(*) as candidate_count FROM candidates GROUP BY job_role ORDER BY candidate_count DESC;
SELECT job_role, COUNT(*) as job_count FROM job_descriptions GROUP BY job_role ORDER BY job_count DESC;
