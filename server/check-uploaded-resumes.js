import { pool } from './db.js';

async function checkUploadedResumes() {
  console.log('🔍 Checking Uploaded Resumes Status\n');
  console.log('=' .repeat(70));
  
  const client = await pool.connect();
  
  try {
    // 1. Check total candidates
    console.log('\n1. Total Candidates in Database:');
    const totalCandidates = await client.query('SELECT COUNT(*) as count FROM candidates');
    console.log(`   Total: ${totalCandidates.rows[0].count} candidates`);

    // 2. Show recent candidates
    console.log('\n2. Recent Candidates (Last 10):');
    const recentCandidates = await client.query(`
      SELECT full_name, email, job_role, created_at 
      FROM candidates 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    
    console.log('\n   Name                | Job Role              | Created At');
    console.log('   ' + '-'.repeat(66));
    recentCandidates.rows.forEach(row => {
      const name = (row.full_name || 'Unknown').padEnd(19);
      const role = (row.job_role || 'Not Set').padEnd(21);
      const date = new Date(row.created_at).toLocaleString();
      console.log(`   ${name} | ${role} | ${date}`);
    });

    // 3. Check uploaded_resumes table
    console.log('\n3. Uploaded Resumes Table:');
    const uploadedResumes = await client.query(`
      SELECT COUNT(*) as count FROM uploaded_resumes
    `);
    console.log(`   Total uploaded resumes: ${uploadedResumes.rows[0].count}`);

    const recentUploads = await client.query(`
      SELECT ur.file_name, ur.parse_status, c.full_name, ur.created_at
      FROM uploaded_resumes ur
      LEFT JOIN candidates c ON c.id = ur.candidate_id
      ORDER BY ur.created_at DESC
      LIMIT 10
    `);

    if (recentUploads.rows.length > 0) {
      console.log('\n   Recent Uploads:');
      console.log('   File Name           | Status    | Candidate Name    | Uploaded');
      console.log('   ' + '-'.repeat(70));
      recentUploads.rows.forEach(row => {
        const file = (row.file_name || 'Unknown').substring(0, 19).padEnd(19);
        const status = (row.parse_status || 'unknown').padEnd(9);
        const name = (row.full_name || 'Not linked').padEnd(17);
        const date = new Date(row.created_at).toLocaleString().substring(0, 16);
        console.log(`   ${file} | ${status} | ${name} | ${date}`);
      });
    } else {
      console.log('   No uploads found');
    }

    // 4. Check candidate_matches
    console.log('\n4. Candidate Matches:');
    const matches = await client.query(`
      SELECT COUNT(*) as count FROM candidate_matches
    `);
    console.log(`   Total matches: ${matches.rows[0].count}`);

    const recentMatches = await client.query(`
      SELECT c.full_name, j.title, cm.match_score, cm.created_at
      FROM candidate_matches cm
      JOIN candidates c ON c.id = cm.candidate_id
      JOIN job_descriptions j ON j.id = cm.job_id
      ORDER BY cm.created_at DESC
      LIMIT 5
    `);

    if (recentMatches.rows.length > 0) {
      console.log('\n   Recent Matches:');
      recentMatches.rows.forEach(row => {
        console.log(`   - ${row.full_name} → ${row.title}: ${row.match_score}%`);
      });
    } else {
      console.log('   No matches found');
    }

    // 5. Check for candidates without matches
    console.log('\n5. Candidates Without Matches:');
    const unmatchedCandidates = await client.query(`
      SELECT c.full_name, c.job_role, c.created_at
      FROM candidates c
      LEFT JOIN candidate_matches cm ON cm.candidate_id = c.id
      WHERE cm.id IS NULL
      ORDER BY c.created_at DESC
      LIMIT 10
    `);

    if (unmatchedCandidates.rows.length > 0) {
      console.log(`   Found ${unmatchedCandidates.rows.length} candidates without matches:`);
      unmatchedCandidates.rows.forEach(row => {
        console.log(`   - ${row.full_name} (${row.job_role || 'No role'})`);
      });
      console.log('\n   ⚠️  These candidates need to be matched against jobs!');
      console.log('   Run matching from Job Ranking page or use API endpoint.');
    } else {
      console.log('   ✅ All candidates have been matched');
    }

    // 6. Check for candidates without skills
    console.log('\n6. Candidates Without Skills:');
    const noSkills = await client.query(`
      SELECT c.full_name, c.job_role
      FROM candidates c
      LEFT JOIN candidate_skills cs ON cs.candidate_id = c.id
      WHERE cs.id IS NULL
      LIMIT 10
    `);

    if (noSkills.rows.length > 0) {
      console.log(`   Found ${noSkills.rows.length} candidates without skills:`);
      noSkills.rows.forEach(row => {
        console.log(`   - ${row.full_name} (${row.job_role || 'No role'})`);
      });
      console.log('\n   ⚠️  These candidates may not show up in rankings!');
    } else {
      console.log('   ✅ All candidates have skills');
    }

    console.log('\n' + '='.repeat(70));
    console.log('\n💡 Troubleshooting Tips:');
    console.log('   1. If candidates exist but don\'t show in rankings:');
    console.log('      → They need to be matched against jobs first');
    console.log('      → Go to Job Ranking page and run matching');
    console.log('');
    console.log('   2. If uploaded resumes don\'t create candidates:');
    console.log('      → Check backend is running: python -m uvicorn main:app --reload --port 8000');
    console.log('      → Check logs for parsing errors');
    console.log('');
    console.log('   3. If candidates have no skills:');
    console.log('      → Resume parsing may have failed');
    console.log('      → Try uploading again or check resume format');
    console.log('');

  } catch (error) {
    console.error('\n❌ Check failed!');
    console.error('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkUploadedResumes();
