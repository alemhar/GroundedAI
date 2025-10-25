/**
 * Database Seed Script
 * 
 * Creates test data for development
 */

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

async function seed() {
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
    console.log('🌱 Seeding database...\n');

    // Create test tenant
    const passwordHash = await bcrypt.hash('password123', 10);
    const apiKey = 'tk_' + crypto.randomBytes(32).toString('hex');

    const result = await pool.query(`
      INSERT INTO tenants (
        name, 
        email, 
        password_hash, 
        api_key, 
        company_name, 
        chatbot_name,
        description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, api_key, company_name
    `, [
      'Test User',
      'test@example.com',
      passwordHash,
      apiKey,
      'Test Company Inc.',
      'Test Assistant',
      'A test company for development and testing purposes.'
    ]);

    const tenant = result.rows[0];

    console.log('✅ Test tenant created successfully!\n');
    console.log('📧 Login Credentials:');
    console.log('   Email:    test@example.com');
    console.log('   Password: password123');
    console.log('\n🔑 API Key (for widget/extension):');
    console.log(`   ${tenant.api_key}`);
    console.log('\n🏢 Company:');
    console.log(`   ${tenant.company_name}`);
    console.log('\n✨ You can now start the development server and login!\n');

  } catch (error) {
    if (error.code === '23505') {
      console.log('ℹ️  Test user already exists. Skipping...\n');
    } else {
      console.error('❌ Seeding failed:');
      console.error(error.message);
    }
  } finally {
    await pool.end();
  }
}

seed();
