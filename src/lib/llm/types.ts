/**
 * LLM Provider Abstraction Layer - Type Definitions
 * 
 * This abstraction allows switching between different LLM providers
 * (OpenAI, Anthropic, Ollama, etc.) without changing application code.
 */

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMCompletionOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
}

export interface LLMCompletionResponse {
  content: string;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  model: string;
  finishReason: string;
}

export interface EmbeddingResponse {
  embedding: number[];
  tokensUsed: number;
  model: string;
}

/**
 * Core interface that all LLM providers must implement
 */
export interface ILLMProvider {
  /**
   * Generate text embeddings for semantic search
   * @param text - Text to embed
   * @returns Embedding vector and metadata
   */
  generateEmbedding(text: string): Promise<EmbeddingResponse>;

  /**
   * Generate embeddings in batch (more efficient)
   * @param texts - Array of texts to embed
   * @returns Array of embedding responses
   */
  generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]>;

  /**
   * Generate chat completion
   * @param messages - Conversation messages
   * @param options - Generation options (temperature, etc.)
   * @returns Completion response with content and metadata
   */
  generateChatCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResponse>;

  /**
   * Generate streaming chat completion
   * @param messages - Conversation messages
   * @param options - Generation options
   * @returns Async iterator of content chunks
   */
  streamChatCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): AsyncIterableIterator<string>;

  /**
   * Get provider name (e.g., "OpenAI", "Anthropic")
   */
  getProviderName(): string;

  /**
   * Get available models for this provider
   */
  getAvailableModels(): {
    chat: string[];
    embedding: string[];
  };
}
