import { pool } from './db.js';

async function verifyJobRoles() {
  console.log('🔍 Verifying Job Role Implementation\n');
  console.log('=' .repeat(70));
  
  const client = await pool.connect();
  
  try {
    // 1. Check if job_role column exists in candidates
    console.log('\n1. Checking candidates table structure...');
    const candidatesColumns = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'candidates' AND column_name = 'job_role'
    `);
    
    if (candidatesColumns.rows.length > 0) {
      console.log('   ✅ job_role column exists in candidates table');
    } else {
      console.log('   ❌ job_role column NOT found in candidates table');
      return;
    }

    // 2. Check if job_role column exists in job_descriptions
    console.log('\n2. Checking job_descriptions table structure...');
    const jobsColumns = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'job_descriptions' AND column_name = 'job_role'
    `);
    
    if (jobsColumns.rows.length > 0) {
      console.log('   ✅ job_role column exists in job_descriptions table');
    } else {
      console.log('   ❌ job_role column NOT found in job_descriptions table');
      return;
    }

    // 3. Show candidate job roles
    console.log('\n3. Candidate Job Roles:');
    const candidates = await client.query(`
      SELECT full_name, job_role, email 
      FROM candidates 
      ORDER BY job_role, full_name 
      LIMIT 15
    `);
    
    console.log('\n   Name                    | Job Role              | Email');
    console.log('   ' + '-'.repeat(66));
    candidates.rows.forEach(row => {
      const name = (row.full_name || 'Unknown').padEnd(23);
      const role = (row.job_role || 'Not Set').padEnd(21);
      const email = (row.email || '').substring(0, 25);
      console.log(`   ${name} | ${role} | ${email}`);
    });

    // 4. Show job role distribution for candidates
    console.log('\n4. Candidate Distribution by Job Role:');
    const candidateStats = await client.query(`
      SELECT job_role, COUNT(*) as count 
      FROM candidates 
      GROUP BY job_role 
      ORDER BY count DESC
    `);
    
    candidateStats.rows.forEach(row => {
      const role = (row.job_role || 'Not Set').padEnd(25);
      const count = row.count;
      const bar = '█'.repeat(Math.min(count, 50));
      console.log(`   ${role} : ${count.toString().padStart(3)} ${bar}`);
    });

    // 5. Show job descriptions with roles
    console.log('\n5. Job Descriptions with Roles:');
    const jobs = await client.query(`
      SELECT title, company, job_role 
      FROM job_descriptions 
      ORDER BY job_role, title
    `);
    
    console.log('\n   Title                   | Company        | Job Role');
    console.log('   ' + '-'.repeat(66));
    jobs.rows.forEach(row => {
      const title = (row.title || 'Unknown').padEnd(23);
      const company = (row.company || '').padEnd(14);
      const role = (row.job_role || 'Not Set');
      console.log(`   ${title} | ${company} | ${role}`);
    });

    // 6. Show job role distribution for jobs
    console.log('\n6. Job Distribution by Role:');
    const jobStats = await client.query(`
      SELECT job_role, COUNT(*) as count 
      FROM job_descriptions 
      GROUP BY job_role 
      ORDER BY count DESC
    `);
    
    jobStats.rows.forEach(row => {
      const role = (row.job_role || 'Not Set').padEnd(25);
      const count = row.count;
      const bar = '█'.repeat(Math.min(count * 5, 50));
      console.log(`   ${role} : ${count.toString().padStart(3)} ${bar}`);
    });

    // 7. Test filtering - show matches for a specific role
    console.log('\n7. Testing Role-Based Filtering:');
    const testRole = 'Frontend Developer';
    console.log(`   Looking for candidates with role: "${testRole}"`);
    
    const filteredCandidates = await client.query(`
      SELECT full_name, job_role 
      FROM candidates 
      WHERE job_role = $1
    `, [testRole]);
    
    console.log(`   ✅ Found ${filteredCandidates.rows.length} candidates`);
    filteredCandidates.rows.slice(0, 5).forEach(row => {
      console.log(`      - ${row.full_name}`);
    });

    // 8. Check indexes
    console.log('\n8. Checking Indexes:');
    const indexes = await client.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE tablename IN ('candidates', 'job_descriptions') 
      AND indexname LIKE '%job_role%'
    `);
    
    if (indexes.rows.length > 0) {
      console.log('   ✅ Job role indexes found:');
      indexes.rows.forEach(row => {
        console.log(`      - ${row.indexname}`);
      });
    } else {
      console.log('   ⚠️  No job_role indexes found (may affect performance)');
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ Job Role Implementation Verified Successfully!');
    console.log('='.repeat(70));
    console.log('\nNext Steps:');
    console.log('1. Restart your servers');
    console.log('2. Go to Job Ranking page');
    console.log('3. Look for "Filter by Job Role" dropdown');
    console.log('4. Test filtering by selecting different roles\n');

  } catch (error) {
    console.error('\n❌ Verification failed!');
    console.error('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

verifyJobRoles();
