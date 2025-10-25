/**
 * RAG Service
 * 
 * Implements Retrieval Augmented Generation pipeline
 */

import { LLMProviderFactory } from './llm/factory';
import { searchSimilarEmbeddings } from './embeddingService';

export interface RAGSource {
  filename: string;
  chunk: string;
  similarity_score: number;
  chunk_index: number;
}

export interface RAGResponse {
  answer: string;
  sources: RAGSource[];
  context_used: string;
}

export interface RAGOptions {
  maxSources?: number;      // Max sources to retrieve (default: 5)
  minSimilarity?: number;   // Minimum similarity threshold (default: 0.7)
  includeContext?: boolean; // Include context in response (default: false)
}

/**
 * Main RAG pipeline
 * 
 * 1. Generate embedding for user question
 * 2. Search for similar chunks in pgvector
 * 3. Build context from retrieved chunks
 * 4. Generate response using LLM
 * 5. Return answer with sources
 */
export async function generateRAGResponse(
  question: string,
  tenantId: string,
  options: RAGOptions = {}
): Promise<RAGResponse> {
  const {
    maxSources = 5,
    minSimilarity = 0.7,
    includeContext = false,
  } = options;

  // Step 1: Create LLM provider
  const llmProvider = LLMProviderFactory.createFromEnv();

  // Step 2: Generate embedding for the question
  console.log('[RAG] Generating question embedding...');
  const questionEmbedding = await llmProvider.generateEmbedding(question);

  // Step 3: Search for similar chunks
  console.log('[RAG] Searching for similar chunks...');
  const similarChunks = await searchSimilarEmbeddings(
    questionEmbedding.embedding,
    tenantId,
    maxSources,
    minSimilarity
  );

  if (similarChunks.length === 0) {
    // No relevant documents found
    return {
      answer: "I don't have enough information in the knowledge base to answer that question. Please try uploading relevant documents first, or rephrase your question.",
      sources: [],
      context_used: '',
    };
  }

  console.log(`[RAG] Found ${similarChunks.length} relevant chunks`);

  // Step 4: Build context from retrieved chunks
  const context = buildContext(similarChunks);

  // Step 5: Build prompt for LLM
  const systemPrompt = `You are a helpful AI assistant. Answer the user's question based ONLY on the provided context. 

IMPORTANT RULES:
- Use only the information from the context below
- If the context doesn't contain enough information, say so clearly
- Do not make up information or use external knowledge
- Cite specific details from the context when possible
- Be concise and direct

Context:
${context}`;

  const userPrompt = `Question: ${question}

Please provide a helpful answer based on the context above.`;

  // Step 6: Generate response
  console.log('[RAG] Generating LLM response...');
  const completion = await llmProvider.generateChatCompletion([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], {
    temperature: 0.3, // Lower temperature for more factual responses
    maxTokens: 500,
  });

  // Step 7: Format sources
  const sources: RAGSource[] = similarChunks.map(chunk => ({
    filename: chunk.filename,
    chunk: truncateText(chunk.chunk_text, 200),
    similarity_score: chunk.similarity_score,
    chunk_index: chunk.chunk_index,
  }));

  console.log('[RAG] Response generated successfully');

  return {
    answer: completion.content,
    sources,
    context_used: includeContext ? context : '',
  };
}

/**
 * Build context string from retrieved chunks
 */
function buildContext(chunks: Array<{
  chunk_text: string;
  filename: string;
  chunk_index: number;
  similarity_score: number;
}>): string {
  return chunks
    .map((chunk, index) => {
      return `[Source ${index + 1}: ${chunk.filename}]
${chunk.chunk_text}
`;
    })
    .join('\n---\n\n');
}

/**
 * Truncate text to a maximum length
 */
function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
}

/**
 * Validate that tenant has documents
 */
export async function validateTenantHasDocuments(tenantId: string): Promise<boolean> {
  const { query } = await import('./db');
  const result = await query(
    'SELECT COUNT(*) as count FROM documents WHERE tenant_id = $1 AND status = $2',
    [tenantId, 'completed']
  );
  return parseInt(result.rows[0]?.count || '0') > 0;
}
