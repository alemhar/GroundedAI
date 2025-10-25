/**
 * Embedding Service
 * 
 * Generates embeddings using LLM Provider abstraction
 * Stores embeddings in pgvector database
 */

import { query } from './db';
import { LLMProviderFactory } from './llm/factory';
import { TextChunk } from './textChunker';

export interface EmbeddingResult {
  chunk_id: string;
  embedding: number[];
  success: boolean;
  error?: string;
}

/**
 * Generate embeddings for text chunks
 */
export async function generateEmbeddings(
  chunks: TextChunk[],
  documentId: string,
  tenantId: string
): Promise<{ successful: number; failed: number; errors: string[] }> {
  // Create LLM provider from environment
  const llmProvider = LLMProviderFactory.createFromEnv();

  let successful = 0;
  let failed = 0;
  const errors: string[] = [];

  // Process chunks in batches to avoid rate limits
  const batchSize = 10;
  
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    
    // Process batch concurrently
    const batchPromises = batch.map(async (chunk) => {
      try {
        // Generate embedding using LLM provider
        const embeddingResponse = await llmProvider.generateEmbedding(chunk.content);
        
        // Store in database
        await query(
          `INSERT INTO embeddings (
            document_id,
            tenant_id,
            chunk_text,
            chunk_index,
            start_char,
            end_char,
            embedding
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            documentId,
            tenantId,
            chunk.content,
            chunk.chunk_index,
            chunk.start_char,
            chunk.end_char,
            JSON.stringify(embeddingResponse.embedding), // pgvector will handle conversion
          ]
        );

        successful++;
      } catch (error) {
        failed++;
        const errorMsg = `Chunk ${chunk.chunk_index}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(errorMsg);
        console.error(`Failed to generate embedding for chunk ${chunk.chunk_index}:`, error);
      }
    });

    // Wait for batch to complete
    await Promise.allSettled(batchPromises);

    // Add small delay between batches to avoid rate limits
    if (i + batchSize < chunks.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return { successful, failed, errors };
}

/**
 * Delete embeddings for a document
 */
export async function deleteEmbeddings(documentId: string): Promise<void> {
  await query('DELETE FROM embeddings WHERE document_id = $1', [documentId]);
}

/**
 * Get embedding count for a document
 */
export async function getEmbeddingCount(documentId: string): Promise<number> {
  const result = await query(
    'SELECT COUNT(*) as count FROM embeddings WHERE document_id = $1',
    [documentId]
  );
  return parseInt(result.rows[0]?.count || '0');
}

/**
 * Search for similar embeddings using cosine similarity
 */
export async function searchSimilarEmbeddings(
  queryEmbedding: number[],
  tenantId: string,
  limit: number = 5,
  minSimilarity: number = 0.7
): Promise<Array<{
  chunk_text: string;
  similarity_score: number;
  document_id: string;
  filename: string;
  chunk_index: number;
}>> {
  const embeddingVector = `[${queryEmbedding.join(',')}]`;
  
  const result = await query(
    `SELECT 
      e.chunk_text,
      e.chunk_index,
      e.document_id,
      d.filename,
      1 - (e.embedding <=> $1::vector) as similarity_score
    FROM embeddings e
    JOIN documents d ON e.document_id = d.id
    WHERE e.tenant_id = $2
      AND d.status = 'completed'
      AND 1 - (e.embedding <=> $1::vector) >= $3
    ORDER BY e.embedding <=> $1::vector
    LIMIT $4`,
    [embeddingVector, tenantId, minSimilarity, limit]
  );

  return result.rows;
}
