/**
 * OpenAI Provider Implementation
 * 
 * Implements the ILLMProvider interface for OpenAI's API
 */

import OpenAI from 'openai';
import {
  ILLMProvider,
  LLMMessage,
  LLMCompletionOptions,
  LLMCompletionResponse,
  EmbeddingResponse,
} from '../types';

export class OpenAIProvider implements ILLMProvider {
  private client: OpenAI;
  private chatModel: string;
  private embeddingModel: string;

  constructor(
    apiKey: string,
    chatModel = 'gpt-4o-mini',
    embeddingModel = 'text-embedding-3-small'
  ) {
    this.client = new OpenAI({ apiKey });
    this.chatModel = chatModel;
    this.embeddingModel = embeddingModel;
  }

  async generateEmbedding(text: string): Promise<EmbeddingResponse> {
    try {
      const response = await this.client.embeddings.create({
        model: this.embeddingModel,
        input: text,
      });

      return {
        embedding: response.data[0].embedding,
        tokensUsed: response.usage.total_tokens,
        model: this.embeddingModel,
      };
    } catch (error) {
      console.error('OpenAI embedding generation failed:', error);
      throw new Error(`Failed to generate embedding: ${error}`);
    }
  }

  async generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.embeddingModel,
        input: texts,
      });

      return response.data.map((item) => ({
        embedding: item.embedding,
        tokensUsed: response.usage.total_tokens / texts.length, // Approximate per text
        model: this.embeddingModel,
      }));
    } catch (error) {
      console.error('OpenAI batch embedding generation failed:', error);
      throw new Error(`Failed to generate embeddings: ${error}`);
    }
  }

  async generateChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): Promise<LLMCompletionResponse> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: messages as OpenAI.Chat.ChatCompletionMessageParam[],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens,
        top_p: options.topP,
      });

      const choice = response.choices[0];

      return {
        content: choice.message.content || '',
        tokensUsed: {
          prompt: response.usage?.prompt_tokens || 0,
          completion: response.usage?.completion_tokens || 0,
          total: response.usage?.total_tokens || 0,
        },
        model: response.model,
        finishReason: choice.finish_reason,
      };
    } catch (error) {
      console.error('OpenAI chat completion failed:', error);
      throw new Error(`Failed to generate chat completion: ${error}`);
    }
  }

  async *streamChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): AsyncIterableIterator<string> {
    try {
      const stream = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: messages as OpenAI.Chat.ChatCompletionMessageParam[],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens,
        top_p: options.topP,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }
    } catch (error) {
      console.error('OpenAI streaming chat completion failed:', error);
      throw new Error(`Failed to stream chat completion: ${error}`);
    }
  }

  getProviderName(): string {
    return 'OpenAI';
  }

  getAvailableModels() {
    return {
      chat: [
        'gpt-4o',
        'gpt-4o-mini',
        'gpt-4-turbo',
        'gpt-4',
        'gpt-3.5-turbo',
      ],
      embedding: [
        'text-embedding-3-small',
        'text-embedding-3-large',
        'text-embedding-ada-002',
      ],
    };
  }
}
