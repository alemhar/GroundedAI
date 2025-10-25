/**
 * Inspect Embeddings Script
 * 
 * View embeddings and document data in the database
 */

require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const { Pool } = require('pg');

async function inspectEmbeddings() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔍 Inspecting Database...\n');

    // 1. Show documents
    console.log('📄 DOCUMENTS:');
    console.log('═'.repeat(80));
    const docs = await pool.query(`
      SELECT 
        id,
        filename,
        file_type,
        file_size,
        status,
        chunk_count,
        TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') as uploaded_at
      FROM documents
      ORDER BY created_at DESC
      LIMIT 5
    `);
    
    if (docs.rows.length === 0) {
      console.log('No documents found.\n');
    } else {
      docs.rows.forEach((doc, i) => {
        console.log(`${i + 1}. ${doc.filename}`);
        console.log(`   ID: ${doc.id}`);
        console.log(`   Type: ${doc.file_type} | Size: ${(doc.file_size / 1024).toFixed(2)} KB`);
        console.log(`   Status: ${doc.status} | Chunks: ${doc.chunk_count || 0}`);
        console.log(`   Uploaded: ${doc.uploaded_at}`);
        console.log();
      });
    }

    // 2. Show embedding statistics
    console.log('\n📊 EMBEDDING STATISTICS:');
    console.log('═'.repeat(80));
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_embeddings,
        COUNT(DISTINCT document_id) as documents_with_embeddings,
        COUNT(DISTINCT tenant_id) as tenants_with_embeddings
      FROM embeddings
    `);
    
    const stat = stats.rows[0];
    console.log(`Total Embeddings: ${stat.total_embeddings}`);
    console.log(`Documents: ${stat.documents_with_embeddings}`);
    console.log(`Tenants: ${stat.tenants_with_embeddings}`);

    // 3. Show embeddings per document
    if (docs.rows.length > 0) {
      console.log('\n\n🧩 EMBEDDINGS BY DOCUMENT:');
      console.log('═'.repeat(80));
      
      const embeddingsByDoc = await pool.query(`
        SELECT 
          d.filename,
          d.id as doc_id,
          COUNT(e.id) as embedding_count,
          MIN(LENGTH(e.chunk_text)) as min_chunk_size,
          MAX(LENGTH(e.chunk_text)) as max_chunk_size,
          ROUND(AVG(LENGTH(e.chunk_text))) as avg_chunk_size
        FROM documents d
        LEFT JOIN embeddings e ON d.id = e.document_id
        GROUP BY d.id, d.filename
        ORDER BY d.created_at DESC
      `);
      
      embeddingsByDoc.rows.forEach((doc, i) => {
        console.log(`${i + 1}. ${doc.filename}`);
        console.log(`   Embeddings: ${doc.embedding_count}`);
        console.log(`   Chunk sizes: ${doc.min_chunk_size}-${doc.max_chunk_size} chars (avg: ${doc.avg_chunk_size})`);
        console.log();
      });
    }

    // 4. Show sample embeddings from most recent document
    if (docs.rows.length > 0 && docs.rows[0].chunk_count > 0) {
      const latestDocId = docs.rows[0].id;
      const latestDocName = docs.rows[0].filename;
      
      console.log('\n\n📝 SAMPLE CHUNKS (Latest Document):');
      console.log('═'.repeat(80));
      console.log(`Document: ${latestDocName}\n`);
      
      const samples = await pool.query(`
        SELECT 
          chunk_index,
          LEFT(chunk_text, 150) as chunk_preview,
          LENGTH(chunk_text) as chunk_length,
          start_char,
          end_char,
          vector_dims(embedding) as vector_dimensions
        FROM embeddings
        WHERE document_id = $1
        ORDER BY chunk_index
        LIMIT 3
      `, [latestDocId]);
      
      samples.rows.forEach((chunk) => {
        console.log(`Chunk ${chunk.chunk_index}:`);
        console.log(`   Text: "${chunk.chunk_preview}..."`);
        console.log(`   Length: ${chunk.chunk_length} chars (pos: ${chunk.start_char}-${chunk.end_char})`);
        console.log(`   Vector: ${chunk.vector_dimensions} dimensions`);
        console.log();
      });

      // 5. Show actual embedding vector (first chunk only)
      console.log('\n\n🔢 ACTUAL EMBEDDING VECTOR (First Chunk):');
      console.log('═'.repeat(80));
      
      const vectorSample = await pool.query(`
        SELECT 
          chunk_index,
          embedding
        FROM embeddings
        WHERE document_id = $1
        ORDER BY chunk_index
        LIMIT 1
      `, [latestDocId]);
      
      if (vectorSample.rows.length > 0) {
        const vector = vectorSample.rows[0].embedding;
        // Parse the vector string (pgvector returns as string)
        const vectorArray = vector.replace(/[\[\]]/g, '').split(',').map(Number);
        
        console.log(`Chunk ${vectorSample.rows[0].chunk_index}:`);
        console.log(`Full vector length: ${vectorArray.length} dimensions`);
        console.log(`\nFirst 10 values: [${vectorArray.slice(0, 10).map(v => v.toFixed(6)).join(', ')}...]`);
        console.log(`Last 10 values: [...${vectorArray.slice(-10).map(v => v.toFixed(6)).join(', ')}]`);
        console.log(`\nValue range: ${Math.min(...vectorArray).toFixed(6)} to ${Math.max(...vectorArray).toFixed(6)}`);
      }
    }

    console.log('\n\n✅ Inspection complete!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

// Run the inspection
inspectEmbeddings().catch(console.error);
