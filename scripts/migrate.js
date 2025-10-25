/**
 * Database Migration Script
 * 
 * Runs the schema.sql file to create all tables and indexes
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
  // Load environment variables - try .env.local first, then .env
  require('dotenv').config({ path: '.env.local' });
  require('dotenv').config({ path: '.env' });

  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not found in environment variables');
    console.error('   Please check your .env or .env.local file');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔄 Starting database migration...\n');

    // Read schema file
    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema
    await pool.query(schema);

    console.log('\n✅ Migration completed successfully!');
    console.log('   - All tables created');
    console.log('   - All indexes created');
    console.log('   - Triggers configured');
    console.log('\n📊 Database is ready for use!\n');
  } catch (error) {
    console.error('\n❌ Migration failed:');
    console.error(error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
