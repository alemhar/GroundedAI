-- GroundedAI Database Schema
-- PostgreSQL with pgvector extension for RAG-powered chatbot

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Tenants table (Companies/Businesses)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  api_key VARCHAR(255) UNIQUE NOT NULL,
  
  -- Company details
  company_name VARCHAR(255),
  chatbot_name VARCHAR(100) DEFAULT 'AI Assistant',
  address TEXT,
  phone VARCHAR(50),
  website VARCHAR(255),
  description TEXT,
  
  -- Widget settings (JSON)
  widget_settings JSONB DEFAULT '{}',
  
  -- LLM provider configuration (for future per-tenant providers)
  llm_provider VARCHAR(50) DEFAULT 'openai',
  llm_config JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Documents table (Uploaded files)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- File info
  filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,  -- 'pdf', 'docx', 'txt', 'md'
  file_size INTEGER NOT NULL,      -- bytes
  
  -- Processing
  status VARCHAR(50) DEFAULT 'processing',  -- 'processing', 'completed', 'failed'
  error_message TEXT,
  
  -- Content
  content TEXT,  -- Extracted text
  chunk_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Embeddings table (Vector storage for RAG)
CREATE TABLE IF NOT EXISTS embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  
  -- Chunk data
  content TEXT NOT NULL,  -- The actual text chunk
  embedding VECTOR(1536) NOT NULL,  -- OpenAI embedding (1536 dimensions)
  
  -- Metadata (page number, section, etc.)
  metadata JSONB DEFAULT '{}',
  
  -- Timestamp
  created_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table (Chat sessions)
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Session tracking
  session_id VARCHAR(255),  -- For widget/extension sessions
  user_identifier VARCHAR(255),  -- Optional end-user tracking
  
  -- Source tracking
  source VARCHAR(50) DEFAULT 'dashboard',  -- 'dashboard', 'widget', 'extension'
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages table (Individual chat messages)
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  
  -- Message data
  role VARCHAR(50) NOT NULL,  -- 'user' or 'assistant'
  content TEXT NOT NULL,
  
  -- Sources (for assistant messages)
  sources JSONB,  -- Array of document references
  
  -- Metrics
  token_count INTEGER,
  response_time_ms INTEGER,
  
  -- Timestamp
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tenants_email ON tenants(email);
CREATE INDEX IF NOT EXISTS idx_tenants_api_key ON tenants(api_key);

CREATE INDEX IF NOT EXISTS idx_documents_tenant ON documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_created ON documents(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_embeddings_tenant ON embeddings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_embeddings_document ON embeddings(document_id);

-- Critical: Vector similarity search index using ivfflat
-- lists = 100 is good for < 10k embeddings, increase to 300 for 10k-100k
CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);

CREATE INDEX IF NOT EXISTS idx_conversations_tenant ON conversations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conversations_session ON conversations(session_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created ON conversations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'TenantChat AI database schema created successfully!';
  RAISE NOTICE 'Tables: tenants, documents, embeddings, conversations, messages';
  RAISE NOTICE 'Indexes: optimized for multi-tenant queries and vector search';
  RAISE NOTICE 'Ready to start building! 🚀';
END $$;
