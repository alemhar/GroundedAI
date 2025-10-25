/**
 * Shared TypeScript Types
 * 
 * Type definitions used across the application
 */

/**
 * Tenant (Company/Business)
 */
export interface Tenant {
  id: string;
  name: string;
  email: string;
  api_key: string;
  company_name?: string;
  chatbot_name?: string;
  address?: string;
  phone?: string;
  website?: string;
  description?: string;
  widget_settings?: WidgetSettings;
  created_at: Date;
  updated_at: Date;
}

/**
 * Document (Uploaded File)
 */
export interface Document {
  id: string;
  tenant_id: string;
  filename: string;
  file_type: 'pdf' | 'docx' | 'txt' | 'md';
  file_size: number;
  status: 'processing' | 'completed' | 'failed';
  error_message?: string;
  content?: string;
  chunk_count: number;
  created_at: Date;
  updated_at: Date;
}

/**
 * Embedding (Vector Storage)
 */
export interface Embedding {
  id: string;
  tenant_id: string;
  document_id: string;
  content: string;
  embedding: number[];
  metadata?: Record<string, any>;
  created_at: Date;
}

/**
 * Conversation
 */
export interface Conversation {
  id: string;
  tenant_id: string;
  session_id?: string;
  user_identifier?: string;
  source: 'dashboard' | 'widget' | 'extension';
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

/**
 * Message
 */
export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  token_count?: number;
  response_time_ms?: number;
  created_at: Date;
}

/**
 * Source Citation
 */
export interface Source {
  document_id: string;
  filename: string;
  chunk: string;
  similarity_score: number;
  metadata?: Record<string, any>;
}

/**
 * Widget Settings
 */
export interface WidgetSettings {
  primaryColor?: string;
  position?: 'bottom-right' | 'bottom-left';
  welcomeMessage?: string;
  avatar?: string;
  showBranding?: boolean;
}

/**
 * API Response Wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

/**
 * Pagination
 */
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Chat Response
 */
export interface ChatResponse {
  message: Message;
  conversation_id: string;
  debug?: {
    retrieved_chunks: number;
    embedding_time_ms: number;
    search_time_ms: number;
    llm_time_ms: number;
    total_time_ms: number;
    tokens_used: {
      prompt: number;
      completion: number;
      total: number;
    };
  };
}

/**
 * Document with Statistics
 */
export interface DocumentWithStats extends Document {
  conversation_count?: number;
  times_referenced?: number;
}

/**
 * Analytics Overview
 */
export interface AnalyticsOverview {
  total_conversations: number;
  total_messages: number;
  avg_messages_per_conversation: number;
  total_documents: number;
  total_embeddings: number;
  sources: {
    dashboard: number;
    widget: number;
    extension: number;
  };
}
