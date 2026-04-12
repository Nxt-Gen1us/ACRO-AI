import { pool } from './db.js';

async function migrateJobRole() {
  console.log('🚀 Starting job_role migration...\n');

  let client;
  
  try {
    client = await pool.connect();
    console.log('✓ Connected to database\n');
    // Step 1: Add job_role column to candidates
    console.log('1. Adding job_role column to candidates table...');
    await client.query(`
      ALTER TABLE candidates ADD COLUMN IF NOT EXISTS job_role VARCHAR(255);
    `);
    console.log('   ✓ Done\n');

    // Step 2: Add job_role column to job_descriptions
    console.log('2. Adding job_role column to job_descriptions table...');
    await client.query(`
      ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS job_role VARCHAR(255);
    `);
    console.log('   ✓ Done\n');

    // Step 3: Create indexes
    console.log('3. Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_candidates_job_role ON candidates(job_role);
      CREATE INDEX IF NOT EXISTS idx_jobs_job_role ON job_descriptions(job_role);
    `);
    console.log('   ✓ Done\n');

    // Step 4: Update existing candidates with inferred job_role
    console.log('4. Inferring job roles for existing candidates...');
    
    // Frontend Developers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'Frontend Developer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%react%' OR
          LOWER(cs.normalized_skill) LIKE '%vue%' OR
          LOWER(cs.normalized_skill) LIKE '%angular%' OR
          LOWER(cs.normalized_skill) LIKE '%frontend%' OR
          LOWER(cs.normalized_skill) LIKE '%css%' OR
          LOWER(cs.normalized_skill) LIKE '%html%'
        )
      );
    `);

    // Backend Developers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'Backend Developer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%node%' OR
          LOWER(cs.normalized_skill) LIKE '%django%' OR
          LOWER(cs.normalized_skill) LIKE '%flask%' OR
          LOWER(cs.normalized_skill) LIKE '%backend%' OR
          LOWER(cs.normalized_skill) LIKE '%api%' OR
          LOWER(cs.normalized_skill) LIKE '%database%'
        )
      );
    `);

    // Full Stack Developers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'Full Stack Developer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%full stack%' OR
          LOWER(cs.normalized_skill) LIKE '%fullstack%' OR
          LOWER(cs.normalized_skill) LIKE '%mern%' OR
          LOWER(cs.normalized_skill) LIKE '%mean%'
        )
      );
    `);

    // Data Scientists
    await client.query(`
      UPDATE candidates c
      SET job_role = 'Data Scientist'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%data science%' OR
          LOWER(cs.normalized_skill) LIKE '%machine learning%' OR
          LOWER(cs.normalized_skill) LIKE '%ml%' OR
          LOWER(cs.normalized_skill) LIKE '%ai%' OR
          LOWER(cs.normalized_skill) LIKE '%tensorflow%' OR
          LOWER(cs.normalized_skill) LIKE '%pytorch%'
        )
      );
    `);

    // DevOps Engineers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'DevOps Engineer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%devops%' OR
          LOWER(cs.normalized_skill) LIKE '%kubernetes%' OR
          LOWER(cs.normalized_skill) LIKE '%docker%' OR
          LOWER(cs.normalized_skill) LIKE '%ci/cd%' OR
          LOWER(cs.normalized_skill) LIKE '%jenkins%' OR
          LOWER(cs.normalized_skill) LIKE '%terraform%'
        )
      );
    `);

    // QA Engineers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'QA Engineer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%qa%' OR
          LOWER(cs.normalized_skill) LIKE '%testing%' OR
          LOWER(cs.normalized_skill) LIKE '%selenium%' OR
          LOWER(cs.normalized_skill) LIKE '%test automation%' OR
          LOWER(cs.normalized_skill) LIKE '%quality assurance%'
        )
      );
    `);

    // Mobile Developers
    await client.query(`
      UPDATE candidates c
      SET job_role = 'Mobile Developer'
      WHERE job_role IS NULL
      AND EXISTS (
        SELECT 1 FROM candidate_skills cs 
        WHERE cs.candidate_id = c.id 
        AND (
          LOWER(cs.normalized_skill) LIKE '%mobile%' OR
          LOWER(cs.normalized_skill) LIKE '%android%' OR
          LOWER(cs.normalized_skill) LIKE '%ios%' OR
          LOWER(cs.normalized_skill) LIKE '%react native%' OR
          LOWER(cs.normalized_skill) LIKE '%flutter%' OR
          LOWER(cs.normalized_skill) LIKE '%swift%' OR
          LOWER(cs.normalized_skill) LIKE '%kotlin%'
        )
      );
    `);

    // Default for remaining candidates
    await client.query(`
      UPDATE candidates
      SET job_role = 'Software Developer'
      WHERE job_role IS NULL;
    `);
    
    console.log('   ✓ Done\n');

    // Step 5: Update existing jobs with inferred job_role
    console.log('5. Inferring job roles for existing job descriptions...');
    
    await client.query(`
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
    `);
    
    console.log('   ✓ Done\n');

    // Step 6: Show results
    console.log('6. Verification:\n');
    
    const candidateRoles = await client.query(`
      SELECT job_role, COUNT(*) as count 
      FROM candidates 
      GROUP BY job_role 
      ORDER BY count DESC
    `);
    
    console.log('   Candidate job roles:');
    candidateRoles.rows.forEach(row => {
      console.log(`   - ${row.job_role}: ${row.count} candidates`);
    });
    console.log('');

    const jobRoles = await client.query(`
      SELECT job_role, COUNT(*) as count 
      FROM job_descriptions 
      GROUP BY job_role 
      ORDER BY count DESC
    `);
    
    console.log('   Job description roles:');
    jobRoles.rows.forEach(row => {
      console.log(`   - ${row.job_role}: ${row.count} jobs`);
    });
    console.log('');

    console.log('✅ Migration completed successfully!\n');
    console.log('Next steps:');
    console.log('1. Restart your backend: cd ai-backend && python -m uvicorn main:app --reload --port 8000');
    console.log('2. Restart Express server: node index.js');
    console.log('3. Test job role filtering in the UI\n');

  } catch (error) {
    console.error('\n❌ Migration failed!');
    console.error('Error:', error.message);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Run migration
migrateJobRole()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
