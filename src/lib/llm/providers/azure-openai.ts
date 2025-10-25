/**
 * Azure OpenAI Provider Implementation
 * 
 * Implements the ILLMProvider interface for Azure OpenAI Service
 */

import OpenAI from 'openai';
import { AzureOpenAI } from 'openai';
import {
  ILLMProvider,
  LLMMessage,
  LLMCompletionOptions,
  LLMCompletionResponse,
  EmbeddingResponse,
} from '../types';

export class AzureOpenAIProvider implements ILLMProvider {
  private client: AzureOpenAI;
  private chatModel: string;
  private embeddingModel: string;

  constructor(
    apiKey: string,
    endpoint: string,
    apiVersion: string,
    chatModel: string = 'gpt-4o',
    embeddingModel: string = 'text-embedding-ada-002'
  ) {
    this.client = new AzureOpenAI({
      apiKey,
      endpoint,
      apiVersion,
    });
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
      console.error('Azure OpenAI embedding generation failed:', error);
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
        tokensUsed: response.usage.total_tokens / texts.length,
        model: this.embeddingModel,
      }));
    } catch (error) {
      console.error('Azure OpenAI batch embedding generation failed:', error);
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
      console.error('Azure OpenAI chat completion failed:', error);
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
      console.error('Azure OpenAI streaming chat completion failed:', error);
      throw new Error(`Failed to stream chat completion: ${error}`);
    }
  }

  getProviderName(): string {
    return 'Azure OpenAI';
  }

  getAvailableModels() {
    return {
      chat: [
        'gpt-4',
        'gpt-4-32k',
        'gpt-35-turbo',
        'gpt-35-turbo-16k',
      ],
      embedding: [
        'text-embedding-ada-002',
        'text-embedding-3-small',
        'text-embedding-3-large',
      ],
    };
  }
}
