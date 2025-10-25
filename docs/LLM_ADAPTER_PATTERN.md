# LLM Adapter Pattern - Provider Abstraction

## 🎯 Goal

Decouple the application from specific LLM providers (OpenAI, Anthropic, local models) to enable easy switching and support for multiple providers.

---

## 🏗️ Architecture

### Abstraction Layer Design

```
┌─────────────────────────────────────────────────────┐
│           Application Code (RAG, Chat)              │
│         Uses: ILLMProvider interface only           │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│              ILLMProvider Interface                  │
│                                                      │
│  - generateEmbedding(text): Promise<number[]>       │
│  - generateChatCompletion(messages): Promise<...>   │
│  - streamChatCompletion(messages): AsyncIterator    │
└────────────────────┬────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│  OpenAI  │  │ Anthropic│  │  Local   │
│  Adapter │  │  Adapter │  │  Model   │
└──────────┘  └──────────┘  └──────────┘
```

---

## 📝 Interface Definition

### Core Interface

```typescript
// src/lib/llm/types.ts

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

export interface ILLMProvider {
  /**
   * Generate text embeddings for semantic search
   */
  generateEmbedding(text: string): Promise<EmbeddingResponse>;

  /**
   * Generate embeddings in batch (more efficient)
   */
  generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]>;

  /**
   * Generate chat completion
   */
  generateChatCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): Promise<LLMCompletionResponse>;

  /**
   * Generate streaming chat completion
   */
  streamChatCompletion(
    messages: LLMMessage[],
    options?: LLMCompletionOptions
  ): AsyncIterableIterator<string>;

  /**
   * Get provider name
   */
  getProviderName(): string;

  /**
   * Get available models
   */
  getAvailableModels(): {
    chat: string[];
    embedding: string[];
  };
}
```

---

## 🔌 Provider Implementations

### OpenAI Adapter

```typescript
// src/lib/llm/providers/openai.ts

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
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: text,
    });

    return {
      embedding: response.data[0].embedding,
      tokensUsed: response.usage.total_tokens,
      model: this.embeddingModel,
    };
  }

  async generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]> {
    const response = await this.client.embeddings.create({
      model: this.embeddingModel,
      input: texts,
    });

    return response.data.map((item, index) => ({
      embedding: item.embedding,
      tokensUsed: response.usage.total_tokens / texts.length, // Approximate
      model: this.embeddingModel,
    }));
  }

  async generateChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): Promise<LLMCompletionResponse> {
    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: messages as any,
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
  }

  async *streamChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): AsyncIterableIterator<string> {
    const stream = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: messages as any,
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
  }

  getProviderName(): string {
    return 'OpenAI';
  }

  getAvailableModels() {
    return {
      chat: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
      embedding: [
        'text-embedding-3-small',
        'text-embedding-3-large',
        'text-embedding-ada-002',
      ],
    };
  }
}
```

---

### Anthropic Adapter (Future)

```typescript
// src/lib/llm/providers/anthropic.ts

import Anthropic from '@anthropic-ai/sdk';
import {
  ILLMProvider,
  LLMMessage,
  LLMCompletionOptions,
  LLMCompletionResponse,
  EmbeddingResponse,
} from '../types';

export class AnthropicProvider implements ILLMProvider {
  private client: Anthropic;
  private chatModel: string;

  constructor(apiKey: string, chatModel = 'claude-3-5-sonnet-20241022') {
    this.client = new Anthropic({ apiKey });
    this.chatModel = chatModel;
  }

  async generateEmbedding(text: string): Promise<EmbeddingResponse> {
    // Anthropic doesn't have embedding models
    // Could use Voyage AI or fall back to OpenAI embeddings
    throw new Error('Anthropic does not provide embedding models');
  }

  async generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]> {
    throw new Error('Anthropic does not provide embedding models');
  }

  async generateChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): Promise<LLMCompletionResponse> {
    // Convert messages format (OpenAI style to Anthropic style)
    const systemMessage = messages.find((m) => m.role === 'system');
    const conversationMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const response = await this.client.messages.create({
      model: this.chatModel,
      max_tokens: options.maxTokens || 1024,
      temperature: options.temperature ?? 0.7,
      system: systemMessage?.content,
      messages: conversationMessages,
    });

    return {
      content: response.content[0].type === 'text' 
        ? response.content[0].text 
        : '',
      tokensUsed: {
        prompt: response.usage.input_tokens,
        completion: response.usage.output_tokens,
        total: response.usage.input_tokens + response.usage.output_tokens,
      },
      model: response.model,
      finishReason: response.stop_reason || 'stop',
    };
  }

  async *streamChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): AsyncIterableIterator<string> {
    const systemMessage = messages.find((m) => m.role === 'system');
    const conversationMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const stream = await this.client.messages.stream({
      model: this.chatModel,
      max_tokens: options.maxTokens || 1024,
      temperature: options.temperature ?? 0.7,
      system: systemMessage?.content,
      messages: conversationMessages,
    });

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        yield chunk.delta.text;
      }
    }
  }

  getProviderName(): string {
    return 'Anthropic';
  }

  getAvailableModels() {
    return {
      chat: [
        'claude-3-5-sonnet-20241022',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307',
      ],
      embedding: [], // Anthropic doesn't provide embeddings
    };
  }
}
```

---

### Local Model Adapter (Future)

```typescript
// src/lib/llm/providers/ollama.ts

import {
  ILLMProvider,
  LLMMessage,
  LLMCompletionOptions,
  LLMCompletionResponse,
  EmbeddingResponse,
} from '../types';

export class OllamaProvider implements ILLMProvider {
  private baseUrl: string;
  private chatModel: string;
  private embeddingModel: string;

  constructor(
    baseUrl = 'http://localhost:11434',
    chatModel = 'llama3',
    embeddingModel = 'nomic-embed-text'
  ) {
    this.baseUrl = baseUrl;
    this.chatModel = chatModel;
    this.embeddingModel = embeddingModel;
  }

  async generateEmbedding(text: string): Promise<EmbeddingResponse> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.embeddingModel,
        prompt: text,
      }),
    });

    const data = await response.json();

    return {
      embedding: data.embedding,
      tokensUsed: 0, // Ollama doesn't provide token count
      model: this.embeddingModel,
    };
  }

  async generateEmbeddings(texts: string[]): Promise<EmbeddingResponse[]> {
    // Ollama doesn't support batch embeddings natively
    return Promise.all(texts.map((text) => this.generateEmbedding(text)));
  }

  async generateChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): Promise<LLMCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.chatModel,
        messages: messages,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.7,
          num_predict: options.maxTokens,
          top_p: options.topP,
        },
      }),
    });

    const data = await response.json();

    return {
      content: data.message.content,
      tokensUsed: {
        prompt: 0,
        completion: 0,
        total: 0,
      },
      model: this.chatModel,
      finishReason: 'stop',
    };
  }

  async *streamChatCompletion(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): AsyncIterableIterator<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.chatModel,
        messages: messages,
        stream: true,
        options: {
          temperature: options.temperature ?? 0.7,
          num_predict: options.maxTokens,
          top_p: options.topP,
        },
      }),
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter((line) => line.trim());

      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          if (data.message?.content) {
            yield data.message.content;
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
  }

  getProviderName(): string {
    return 'Ollama';
  }

  getAvailableModels() {
    return {
      chat: ['llama3', 'mistral', 'phi', 'gemma'],
      embedding: ['nomic-embed-text', 'mxbai-embed-large'],
    };
  }
}
```

---

## 🏭 Provider Factory

```typescript
// src/lib/llm/factory.ts

import { ILLMProvider } from './types';
import { OpenAIProvider } from './providers/openai';
import { AnthropicProvider } from './providers/anthropic';
import { OllamaProvider } from './providers/ollama';

export type ProviderType = 'openai' | 'anthropic' | 'ollama';

export interface ProviderConfig {
  provider: ProviderType;
  apiKey?: string;
  chatModel?: string;
  embeddingModel?: string;
  baseUrl?: string; // For local models
}

export class LLMProviderFactory {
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
        if (!config.apiKey) {
          throw new Error('Anthropic API key is required');
        }
        return new AnthropicProvider(config.apiKey, config.chatModel);

      case 'ollama':
        return new OllamaProvider(
          config.baseUrl,
          config.chatModel,
          config.embeddingModel
        );

      default:
        throw new Error(`Unknown provider: ${config.provider}`);
    }
  }

  static createFromEnv(): ILLMProvider {
    const provider = (process.env.LLM_PROVIDER || 'openai') as ProviderType;
    const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY;

    return this.createProvider({
      provider,
      apiKey,
      chatModel: process.env.LLM_CHAT_MODEL,
      embeddingModel: process.env.LLM_EMBEDDING_MODEL,
      baseUrl: process.env.LLM_BASE_URL,
    });
  }
}
```

---

## 🔧 Usage in Application

### In RAG System

```typescript
// src/lib/rag.ts

import { LLMProviderFactory } from './llm/factory';
import { ILLMProvider } from './llm/types';

export class RAGService {
  private llmProvider: ILLMProvider;

  constructor(llmProvider?: ILLMProvider) {
    // Use injected provider or create from env
    this.llmProvider = llmProvider || LLMProviderFactory.createFromEnv();
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.llmProvider.generateEmbedding(text);
    return response.embedding;
  }

  async generateAnswer(
    question: string,
    context: string[],
    history: Array<{ role: string; content: string }>
  ): Promise<{ answer: string; tokensUsed: number }> {
    const messages = [
      {
        role: 'system' as const,
        content: `You are a helpful assistant. Answer questions based only on the provided context. If the answer is not in the context, say "I don't have that information."`,
      },
      ...history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      {
        role: 'user' as const,
        content: `Context:\n${context.join('\n\n')}\n\nQuestion: ${question}`,
      },
    ];

    const response = await this.llmProvider.generateChatCompletion(messages, {
      temperature: 0.7,
      maxTokens: 500,
    });

    return {
      answer: response.content,
      tokensUsed: response.tokensUsed.total,
    };
  }
}
```

### In API Routes

```typescript
// src/app/api/chat/test/route.ts

import { LLMProviderFactory } from '@/lib/llm/factory';
import { RAGService } from '@/lib/rag';

export async function POST(request: Request) {
  try {
    const { message, tenantId } = await request.json();

    // Create provider (could be cached per tenant)
    const llmProvider = LLMProviderFactory.createFromEnv();

    // Use RAG service with provider
    const ragService = new RAGService(llmProvider);

    // Rest of the logic...
    const answer = await ragService.generateAnswer(
      message,
      retrievedChunks,
      conversationHistory
    );

    return Response.json({ success: true, data: answer });
  } catch (error) {
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

---

## 🗄️ Database Schema Addition

Add provider configuration to tenants table:

```sql
-- Add to tenants table
ALTER TABLE tenants ADD COLUMN llm_provider VARCHAR(50) DEFAULT 'openai';
ALTER TABLE tenants ADD COLUMN llm_config JSONB DEFAULT '{}';

-- Example llm_config:
{
  "chat_model": "gpt-4o-mini",
  "embedding_model": "text-embedding-3-small",
  "temperature": 0.7,
  "max_tokens": 500
}
```

---

## ⚙️ Environment Variables

```bash
# LLM Provider Configuration
LLM_PROVIDER=openai  # openai | anthropic | ollama

# OpenAI (default)
OPENAI_API_KEY=sk-...
LLM_CHAT_MODEL=gpt-4o-mini
LLM_EMBEDDING_MODEL=text-embedding-3-small

# Anthropic (optional)
ANTHROPIC_API_KEY=sk-ant-...

# Ollama (optional, for local)
LLM_BASE_URL=http://localhost:11434

# Fallback for embeddings when using Anthropic
EMBEDDING_PROVIDER=openai
EMBEDDING_API_KEY=sk-...
```

---

## 🎛️ Tenant-Level Provider Selection (Future)

```typescript
// src/lib/llm/tenant-provider.ts

export async function getTenantProvider(
  tenantId: string
): Promise<ILLMProvider> {
  const tenant = await db.query(
    'SELECT llm_provider, llm_config FROM tenants WHERE id = $1',
    [tenantId]
  );

  const config = tenant.rows[0];

  return LLMProviderFactory.createProvider({
    provider: config.llm_provider || 'openai',
    apiKey: config.llm_config?.api_key || process.env.OPENAI_API_KEY,
    chatModel: config.llm_config?.chat_model,
    embeddingModel: config.llm_config?.embedding_model,
  });
}
```

---

## 🧪 Testing Different Providers

```typescript
// tests/llm-providers.test.ts

import { OpenAIProvider } from '@/lib/llm/providers/openai';
import { AnthropicProvider } from '@/lib/llm/providers/anthropic';

describe('LLM Providers', () => {
  it('should generate embeddings with OpenAI', async () => {
    const provider = new OpenAIProvider(process.env.OPENAI_API_KEY!);
    const result = await provider.generateEmbedding('Hello world');

    expect(result.embedding).toHaveLength(1536);
    expect(result.tokensUsed).toBeGreaterThan(0);
  });

  it('should generate chat completion with Anthropic', async () => {
    const provider = new AnthropicProvider(process.env.ANTHROPIC_API_KEY!);
    const result = await provider.generateChatCompletion([
      { role: 'user', content: 'Say hello' },
    ]);

    expect(result.content).toBeTruthy();
    expect(result.tokensUsed.total).toBeGreaterThan(0);
  });
});
```

---

## 📊 Benefits of This Pattern

### Flexibility
- ✅ Switch providers without changing application code
- ✅ Support multiple providers simultaneously
- ✅ Per-tenant provider configuration

### Cost Optimization
- ✅ Use cheaper models for simple queries
- ✅ Use local models for development
- ✅ Compare provider costs easily

### Risk Mitigation
- ✅ Not locked into single provider
- ✅ Fallback to alternative if primary fails
- ✅ A/B test different models

### Development
- ✅ Mock providers for testing
- ✅ Local development without API costs
- ✅ Consistent interface across providers

---

## 🚀 Implementation Timeline

### Weekend 1 (MVP)
- ✅ Implement ILLMProvider interface
- ✅ Create OpenAIProvider
- ✅ Use in RAG system
- ✅ Basic factory pattern

### Weekend 2
- [ ] Add provider selection in tenant settings
- [ ] Store provider config in database
- [ ] Add UI for provider switching

### Weekend 3+
- [ ] Implement AnthropicProvider
- [ ] Implement OllamaProvider for local
- [ ] Add provider comparison analytics
- [ ] Add fallback logic

---

## 💡 Future Enhancements

### Hybrid Approach
```typescript
// Use different providers for different tasks
const embeddingProvider = new OpenAIProvider(); // Best embeddings
const chatProvider = new AnthropicProvider(); // Better reasoning
const fallbackProvider = new OllamaProvider(); // Local backup
```

### Provider Monitoring
```typescript
class MonitoredProvider implements ILLMProvider {
  constructor(
    private provider: ILLMProvider,
    private metrics: MetricsService
  ) {}

  async generateChatCompletion(...args) {
    const start = Date.now();
    try {
      const result = await this.provider.generateChatCompletion(...args);
      this.metrics.recordSuccess(Date.now() - start, result.tokensUsed);
      return result;
    } catch (error) {
      this.metrics.recordError(error);
      throw error;
    }
  }
}
```

### Auto-Fallback
```typescript
class ResilientProvider implements ILLMProvider {
  constructor(
    private primary: ILLMProvider,
    private fallback: ILLMProvider
  ) {}

  async generateChatCompletion(...args) {
    try {
      return await this.primary.generateChatCompletion(...args);
    } catch (error) {
      console.warn('Primary provider failed, using fallback');
      return await this.fallback.generateChatCompletion(...args);
    }
  }
}
```

---

## ✅ Implementation Checklist

### Phase 1 (Weekend 1)
- [ ] Create `src/lib/llm/types.ts` with interface
- [ ] Create `src/lib/llm/providers/openai.ts`
- [ ] Create `src/lib/llm/factory.ts`
- [ ] Update RAG service to use interface
- [ ] Update API routes to use factory
- [ ] Add environment variable support

### Phase 2 (Future)
- [ ] Add provider selection to tenant settings
- [ ] Implement AnthropicProvider
- [ ] Implement OllamaProvider
- [ ] Add provider switching UI
- [ ] Add usage analytics per provider

---

**This abstraction layer future-proofs your application and makes it easy to adapt to the evolving LLM landscape!** 🚀

_Last updated: Oct 25, 2024_
