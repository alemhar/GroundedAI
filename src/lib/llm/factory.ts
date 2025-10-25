/**
 * LLM Provider Factory
 * 
 * Factory for creating LLM provider instances based on configuration
 */

import { ILLMProvider } from './types';
import { OpenAIProvider } from './providers/openai';

export type ProviderType = 'openai' | 'anthropic' | 'ollama';

export interface ProviderConfig {
  provider: ProviderType;
  apiKey?: string;
  chatModel?: string;
  embeddingModel?: string;
  baseUrl?: string; // For local models like Ollama
}

export class LLMProviderFactory {
  /**
   * Create a provider instance from configuration
   */
  static createProvider(config: ProviderConfig): ILLMProvider {
    switch (config.provider) {
      case 'openai':
        if (!config.apiKey) {
          throw new Error('OpenAI API key is required');
        }
        return new OpenAIProvider(
          config.apiKey,
          config.chatModel,
          config.embeddingModel
        );

      case 'anthropic':
        throw new Error('Anthropic provider not yet implemented. Coming in Weekend 2!');

      case 'ollama':
        throw new Error('Ollama provider not yet implemented. Coming in Weekend 2!');

      default:
        throw new Error(`Unknown provider: ${config.provider}`);
    }
  }

  /**
   * Create a provider from environment variables
   * 
   * Reads configuration from:
   * - LLM_PROVIDER (default: openai)
   * - OPENAI_API_KEY
   * - LLM_CHAT_MODEL
   * - LLM_EMBEDDING_MODEL
   */
  static createFromEnv(): ILLMProvider {
    const provider = (process.env.LLM_PROVIDER || 'openai') as ProviderType;
    
    // Get API key based on provider
    let apiKey: string | undefined;
    if (provider === 'openai') {
      apiKey = process.env.OPENAI_API_KEY;
    } else if (provider === 'anthropic') {
      apiKey = process.env.ANTHROPIC_API_KEY;
    }

    return this.createProvider({
      provider,
      apiKey,
      chatModel: process.env.LLM_CHAT_MODEL,
      embeddingModel: process.env.LLM_EMBEDDING_MODEL,
      baseUrl: process.env.LLM_BASE_URL,
    });
  }

  /**
   * Create a provider for a specific tenant (future feature)
   * Will read tenant-specific configuration from database
   */
  static async createForTenant(tenantId: string): Promise<ILLMProvider> {
    // TODO: Implement in Weekend 2
    // For now, use environment default
    console.warn(`Using default provider for tenant ${tenantId}. Per-tenant configuration coming in Weekend 2!`);
    return this.createFromEnv();
  }
}
