import { pool } from './db.js';

async function cleanupDuplicates() {
  console.log('🧹 Cleaning Up Duplicate Skills and Experience\n');
  console.log('=' .repeat(70));
  
  const client = await pool.connect();
  
  try {
    // 1. Find candidates with duplicate skills
    console.log('\n1. Checking for duplicate skills...');
    const duplicateSkills = await client.query(`
      SELECT candidate_id, raw_skill, COUNT(*) as count
      FROM candidate_skills
      GROUP BY candidate_id, raw_skill
      HAVING COUNT(*) > 1
    `);
    
    console.log(`   Found ${duplicateSkills.rows.length} duplicate skill entries`);

    // 2. Remove duplicate skills (keep only one of each)
    if (duplicateSkills.rows.length > 0) {
      console.log('\n2. Removing duplicate skills...');
      
      for (const dup of duplicateSkills.rows) {
        // Keep the first one, delete the rest
        await client.query(`
          DELETE FROM candidate_skills
          WHERE id IN (
            SELECT id FROM candidate_skills
            WHERE candidate_id = $1 AND raw_skill = $2
            ORDER BY id DESC
            OFFSET 1
          )
        `, [dup.candidate_id, dup.raw_skill]);
      }
      
      console.log(`   ✅ Removed ${duplicateSkills.rows.length} duplicate skill entries`);
    } else {
      console.log('   ✅ No duplicate skills found');
    }

    // 3. Find candidates with duplicate experience entries
    console.log('\n3. Checking for duplicate experience entries...');
    const duplicateExp = await client.query(`
      SELECT candidate_id, company_name, role, COUNT(*) as count
      FROM candidate_experience
      GROUP BY candidate_id, company_name, role
      HAVING COUNT(*) > 1
    `);
    
    console.log(`   Found ${duplicateExp.rows.length} duplicate experience entries`);

    // 4. Remove duplicate experience (keep only one of each)
    if (duplicateExp.rows.length > 0) {
      console.log('\n4. Removing duplicate experience entries...');
      
      for (const dup of duplicateExp.rows) {
        // Keep the first one, delete the rest
        await client.query(`
          DELETE FROM candidate_experience
          WHERE id IN (
            SELECT id FROM candidate_experience
            WHERE candidate_id = $1 AND company_name = $2 AND role = $3
            ORDER BY id DESC
            OFFSET 1
          )
        `, [dup.candidate_id, dup.company_name, dup.role]);
      }
      
      console.log(`   ✅ Removed ${duplicateExp.rows.length} duplicate experience entries`);
    } else {
      console.log('   ✅ No duplicate experience found');
    }

    // 5. Find candidates with duplicate education entries
    console.log('\n5. Checking for duplicate education entries...');
    const duplicateEdu = await client.query(`
      SELECT candidate_id, institution, degree, COUNT(*) as count
      FROM candidate_education
      GROUP BY candidate_id, institution, degree
      HAVING COUNT(*) > 1
    `);
    
    console.log(`   Found ${duplicateEdu.rows.length} duplicate education entries`);

    // 6. Remove duplicate education (keep only one of each)
    if (duplicateEdu.rows.length > 0) {
      console.log('\n6. Removing duplicate education entries...');
      
      for (const dup of duplicateEdu.rows) {
        // Keep the first one, delete the rest
        await client.query(`
          DELETE FROM candidate_education
          WHERE id IN (
            SELECT id FROM candidate_education
            WHERE candidate_id = $1 AND institution = $2 AND degree = $3
            ORDER BY id DESC
            OFFSET 1
          )
        `, [dup.candidate_id, dup.institution, dup.degree]);
      }
      
      console.log(`   ✅ Removed ${duplicateEdu.rows.length} duplicate education entries`);
    } else {
      console.log('   ✅ No duplicate education found');
    }

    // 7. Show summary
    console.log('\n7. Summary:');
    const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM candidates) as total_candidates,
        (SELECT COUNT(*) FROM candidate_skills) as total_skills,
        (SELECT COUNT(*) FROM candidate_experience) as total_experience,
        (SELECT COUNT(*) FROM candidate_education) as total_education
    `);
    
    const s = stats.rows[0];
    console.log(`   Total candidates: ${s.total_candidates}`);
    console.log(`   Total skills: ${s.total_skills}`);
    console.log(`   Total experience: ${s.total_experience}`);
    console.log(`   Total education: ${s.total_education}`);

    // 8. Fix "Contact" names
    console.log('\n8. Checking for candidates named "Contact"...');
    const contactNames = await client.query(`
      SELECT id, full_name, email
      FROM candidates
      WHERE LOWER(full_name) = 'contact'
    `);
    
    if (contactNames.rows.length > 0) {
      console.log(`   Found ${contactNames.rows.length} candidates with name "Contact"`);
      console.log('   ⚠️  These need to be re-uploaded with correct name extraction');
      contactNames.rows.forEach(row => {
        console.log(`      - ID: ${row.id}, Email: ${row.email}`);
      });
    } else {
      console.log('   ✅ No candidates named "Contact"');
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ Cleanup completed!');
    console.log('=' .repeat(70));
    console.log('\nNext steps:');
    console.log('1. Restart backend to use improved name extraction');
    console.log('2. Re-upload any resumes that show "Contact" as name');
    console.log('3. New uploads will not create duplicates\n');

  } catch (error) {
    console.error('\n❌ Cleanup failed!');
    console.error('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

cleanupDuplicates();
