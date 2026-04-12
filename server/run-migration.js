import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'vraj12345',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'talent_match',
});

async function runMigration() {
  console.log('========================================');
  console.log('Running Job Role Migration');
  console.log('========================================\n');

  const client = await pool.connect();
  
  try {
    console.log('Connected to database:', process.env.DB_NAME || 'talent_match');
    console.log('\nApplying migration...\n');

    // Read migration file
    const migrationPath = join(__dirname, 'migrations', 'add_job_role.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf8');

    // Execute migration
    await client.query(migrationSQL);

    console.log('✓ Migration completed successfully!\n');
    
    // Show results
    console.log('Candidate job roles:');
    const candidateRoles = await client.query(
      'SELECT job_role, COUNT(*) as count FROM candidates GROUP BY job_role ORDER BY count DESC'
    );
    console.table(candidateRoles.rows);

    console.log('\nJob description roles:');
    const jobRoles = await client.query(
      'SELECT job_role, COUNT(*) as count FROM job_descriptions GROUP BY job_role ORDER BY count DESC'
    );
    console.table(jobRoles.rows);

    console.log('\n========================================');
    console.log('Migration completed successfully!');
    console.log('========================================\n');
    console.log('Next steps:');
    console.log('1. Restart your backend server: cd ai-backend && python -m uvicorn main:app --reload --port 8000');
    console.log('2. Restart your Express server: cd server && node index.js');
    console.log('3. Test the job role filtering in the Job Ranking page\n');

  } catch (error) {
    console.error('\n❌ Migration failed!');
    console.error('Error:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
