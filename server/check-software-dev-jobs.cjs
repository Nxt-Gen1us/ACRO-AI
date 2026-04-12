const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'talent_match',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function checkSoftwareDevJobs() {
  console.log('🔍 Checking Software Developer Jobs and Candidates\n');
  console.log('='.repeat(70));
  
  // Check jobs with Software Developer role
  const jobsResult = await pool.query(`
    SELECT id, title, company, job_role 
    FROM job_descriptions 
    WHERE job_role = 'Software Developer'
  `);
  
  console.log('\n1. Jobs with "Software Developer" role:');
  console.log(`   Total: ${jobsResult.rows.length}`);
  jobsResult.rows.forEach(job => {
    console.log(`   - ${job.title} at ${job.company} (ID: ${job.id})`);
  });
  
  // Check candidates with Software Developer role
  const candidatesResult = await pool.query(`
    SELECT id, full_name, email, job_role 
    FROM candidates 
    WHERE job_role = 'Software Developer'
  `);
  
  console.log('\n2. Candidates with "Software Developer" role:');
  console.log(`   Total: ${candidatesResult.rows.length}`);
  candidatesResult.rows.forEach(cand => {
    console.log(`   - ${cand.full_name} (${cand.email})`);
  });
  
  // Check matches for these jobs
  if (jobsResult.rows.length > 0) {
    const jobId = jobsResult.rows[0].id;
    const matchesResult = await pool.query(`
      SELECT c.full_name, cm.match_score, cm.match_details
      FROM candidate_matches cm
      JOIN candidates c ON c.id = cm.candidate_id
      WHERE cm.job_id = $1
      ORDER BY cm.match_score DESC
    `, [jobId]);
    
    console.log(`\n3. Matches for "${jobsResult.rows[0].title}":`);
    console.log(`   Total: ${matchesResult.rows.length}`);
    if (matchesResult.rows.length > 0) {
      matchesResult.rows.slice(0, 5).forEach(match => {
        console.log(`   - ${match.full_name}: ${match.match_score}%`);
      });
    } else {
      console.log('   ⚠️  No matches found!');
    }
  }
  
  console.log('\n' + '='.repeat(70));
  
  await pool.end();
}

checkSoftwareDevJobs().catch(console.error);
