# Database Schema Documentation

## 🗄️ Overview

TenantChat AI uses **PostgreSQL with pgvector** extension for storing relational data and vector embeddings.

**Key Features:**
- Multi-tenant architecture with strict data isolation
- Vector similarity search for RAG
- Full conversation history tracking
- Document metadata and status tracking

---

## 📊 Schema Diagram

```
tenants (1) ──────┬────── (N) documents
   │              │
   │              └────── (N) embeddings
   │
   └─────────────────── (N) conversations
                           │
                           └───── (N) messages
```

---

## 📋 Tables

### 1. tenants

Stores information about each tenant (company/business).

```sql
CREATE TABLE tenants (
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
  
  -- Widget settings
  widget_settings JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tenants_email ON tenants(email);
CREATE INDEX idx_tenants_api_key ON tenants(api_key);
```

**Fields:**
- `id`: Unique tenant identifier (UUID)
- `name`: Tenant's full name
- `email`: Login email (unique)
- `password_hash`: bcrypt hashed password
- `api_key`: Unique key for widget/extension auth
- `company_name`: Business name
- `chatbot_name`: Custom chatbot display name
- `widget_settings`: JSON configuration for widget customization

**Widget Settings Example:**
```json
{
  "primaryColor": "#0066cc",
  "position": "bottom-right",
  "welcomeMessage": "Hi! How can I help you?",
  "avatar": "https://...",
  "showBranding": true
}
```

---

### 2. documents

Stores uploaded documents and their processing status.

```sql
CREATE TABLE documents (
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

-- Indexes
CREATE INDEX idx_documents_tenant ON documents(tenant_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created ON documents(created_at DESC);
```

**Fields:**
- `id`: Unique document identifier
- `tenant_id`: Owner of this document
- `filename`: Original file name
- `file_type`: File extension
- `file_size`: Size in bytes
- `status`: Processing status
- `content`: Full extracted text
- `chunk_count`: Number of embeddings created

**Status Values:**
- `processing`: Currently extracting text and generating embeddings
- `completed`: Successfully processed
- `failed`: Error occurred during processing

---

### 3. embeddings

Stores text chunks and their vector embeddings for RAG.

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  
  -- Chunk data
  content TEXT NOT NULL,  -- The actual text chunk
  embedding VECTOR(1536) NOT NULL,  -- OpenAI embedding (1536 dimensions)
  
  -- Metadata
  metadata JSONB DEFAULT '{}',  -- Page number, position, etc.
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_embeddings_tenant ON embeddings(tenant_id);
CREATE INDEX idx_embeddings_document ON embeddings(document_id);

-- Vector similarity search index (CRITICAL for performance)
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);
```

**Fields:**
- `id`: Unique embedding identifier
- `tenant_id`: Owner (for multi-tenant filtering)
- `document_id`: Source document reference
- `content`: Text chunk (800 characters)
- `embedding`: 1536-dimensional vector from OpenAI
- `metadata`: Additional context (page number, section, etc.)

**Metadata Example:**
```json
{
  "page": 5,
  "section": "Product Features",
  "position": 2,
  "total_chunks": 15
}
```

**Vector Search Example:**
```sql
-- Find 5 most similar chunks
SELECT 
  content, 
  filename,
  1 - (embedding <=> $2) as similarity
FROM embeddings e
JOIN documents d ON e.document_id = d.id
WHERE e.tenant_id = $1
ORDER BY embedding <=> $2  -- <=> is cosine distance operator
LIMIT 5;
```

---

### 4. conversations

Tracks chat conversations for history and analytics.

```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Session tracking
  session_id VARCHAR(255),  -- For widget/extension sessions
  user_identifier VARCHAR(255),  -- Optional end-user tracking
  
  -- Metadata
  source VARCHAR(50) DEFAULT 'dashboard',  -- 'dashboard', 'widget', 'extension'
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_conversations_tenant ON conversations(tenant_id);
CREATE INDEX idx_conversations_session ON conversations(session_id);
CREATE INDEX idx_conversations_created ON conversations(created_at DESC);
```

**Fields:**
- `id`: Unique conversation identifier
- `tenant_id`: Owner of the chatbot
- `session_id`: Session tracking for widget users
- `user_identifier`: Optional (email, user ID, etc.)
- `source`: Where conversation originated
- `metadata`: Additional tracking data

**Metadata Example:**
```json
{
  "userAgent": "Mozilla/5.0...",
  "referrer": "https://example.com/products",
  "country": "US",
  "language": "en"
}
```

---

### 5. messages

Stores individual messages within conversations.

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  
  -- Message data
  role VARCHAR(50) NOT NULL,  -- 'user' or 'assistant'
  content TEXT NOT NULL,
  
  -- Sources (for assistant messages)
  sources JSONB,  -- Documents used to generate response
  
  -- Metrics
  token_count INTEGER,
  response_time_ms INTEGER,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
```

**Fields:**
- `id`: Unique message identifier
- `conversation_id`: Parent conversation
- `role`: Who sent the message
- `content`: Message text
- `sources`: Documents referenced (for AI responses)
- `token_count`: OpenAI tokens used
- `response_time_ms`: Time to generate response

**Sources Example:**
```json
[
  {
    "document_id": "123e4567-e89b-12d3-a456-426614174000",
    "filename": "product_catalog.pdf",
    "chunk": "Our products include...",
    "similarity_score": 0.89,
    "page": 3
  },
  {
    "document_id": "223e4567-e89b-12d3-a456-426614174000",
    "filename": "faq.txt",
    "chunk": "Frequently asked questions...",
    "similarity_score": 0.85,
    "page": null
  }
]
```

---

## 🔧 Database Functions

### Generate API Key

```sql
CREATE OR REPLACE FUNCTION generate_api_key()
RETURNS VARCHAR(64) AS $$
BEGIN
  RETURN 'tk_' || encode(gen_random_bytes(32), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Usage
INSERT INTO tenants (name, email, password_hash, api_key)
VALUES ('Company', 'email@example.com', 'hash', generate_api_key());
```

### Update Timestamp Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## 🔍 Common Queries

### Get Tenant Documents with Stats

```sql
SELECT 
  d.id,
  d.filename,
  d.file_type,
  d.file_size,
  d.status,
  d.chunk_count,
  d.created_at,
  COUNT(DISTINCT c.id) as conversation_count,
  COUNT(m.id) as times_referenced
FROM documents d
LEFT JOIN embeddings e ON e.document_id = d.id
LEFT JOIN conversations c ON c.tenant_id = d.tenant_id
LEFT JOIN messages m ON m.sources::jsonb @> jsonb_build_array(
  jsonb_build_object('document_id', d.id)
)
WHERE d.tenant_id = $1
GROUP BY d.id
ORDER BY d.created_at DESC;
```

### Search Similar Content (RAG)

```sql
WITH question_embedding AS (
  SELECT $2::vector as embedding
)
SELECT 
  e.content,
  d.filename,
  d.file_type,
  e.metadata,
  1 - (e.embedding <=> qe.embedding) as similarity_score
FROM embeddings e
JOIN documents d ON e.document_id = d.id
CROSS JOIN question_embedding qe
WHERE e.tenant_id = $1
  AND d.status = 'completed'
ORDER BY e.embedding <=> qe.embedding
LIMIT 5;
```

### Get Conversation with Messages

```sql
SELECT 
  c.id as conversation_id,
  c.created_at,
  json_agg(
    json_build_object(
      'id', m.id,
      'role', m.role,
      'content', m.content,
      'sources', m.sources,
      'created_at', m.created_at
    ) ORDER BY m.created_at
  ) as messages
FROM conversations c
JOIN messages m ON m.conversation_id = c.id
WHERE c.tenant_id = $1
  AND c.id = $2
GROUP BY c.id;
```

### Analytics: Most Asked Questions

```sql
SELECT 
  m.content as question,
  COUNT(*) as times_asked,
  AVG(m.response_time_ms) as avg_response_time,
  MIN(m.created_at) as first_asked,
  MAX(m.created_at) as last_asked
FROM messages m
JOIN conversations c ON c.id = m.conversation_id
WHERE c.tenant_id = $1
  AND m.role = 'user'
  AND m.created_at >= NOW() - INTERVAL '30 days'
GROUP BY m.content
ORDER BY times_asked DESC
LIMIT 10;
```

### Storage Usage per Tenant

```sql
SELECT 
  t.id,
  t.name,
  COUNT(DISTINCT d.id) as document_count,
  SUM(d.file_size) as total_storage_bytes,
  COUNT(e.id) as total_embeddings,
  COUNT(DISTINCT c.id) as total_conversations,
  COUNT(m.id) as total_messages
FROM tenants t
LEFT JOIN documents d ON d.tenant_id = t.id
LEFT JOIN embeddings e ON e.tenant_id = t.id
LEFT JOIN conversations c ON c.tenant_id = t.id
LEFT JOIN messages m ON m.conversation_id = c.id
WHERE t.id = $1
GROUP BY t.id;
```

---

## 🔐 Row-Level Security (Future Enhancement)

```sql
-- Enable RLS
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own data
CREATE POLICY tenant_isolation_documents ON documents
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE POLICY tenant_isolation_embeddings ON embeddings
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE POLICY tenant_isolation_conversations ON conversations
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

-- Set tenant context in application
SET app.current_tenant_id = 'tenant-uuid-here';
```

---

## 🗑️ Data Cleanup / Soft Delete (Future)

```sql
-- Add soft delete column
ALTER TABLE documents ADD COLUMN deleted_at TIMESTAMP;
ALTER TABLE conversations ADD COLUMN deleted_at TIMESTAMP;

-- Modify queries to exclude soft-deleted
SELECT * FROM documents 
WHERE tenant_id = $1 
  AND deleted_at IS NULL;

-- Soft delete function
CREATE OR REPLACE FUNCTION soft_delete_document(doc_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE documents 
  SET deleted_at = NOW() 
  WHERE id = doc_id;
END;
$$ LANGUAGE plpgsql;
```

---

## 📈 Performance Considerations

### Index Strategy

1. **Primary Keys**: Automatic B-tree indexes
2. **Foreign Keys**: Indexed for joins
3. **Vector Index**: IVFFlat for similarity search
4. **Tenant Filters**: Indexed for multi-tenant queries
5. **Timestamps**: Indexed for date range queries

### Vector Index Tuning

```sql
-- Adjust 'lists' based on data size
-- Rule of thumb: lists = sqrt(total_rows)

-- Small dataset (<10k embeddings)
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);

-- Medium dataset (10k-100k embeddings)
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 300);

-- Large dataset (>100k embeddings)
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 1000);
```

### Query Optimization

```sql
-- EXPLAIN ANALYZE for query planning
EXPLAIN ANALYZE
SELECT * FROM embeddings 
WHERE tenant_id = '...'
ORDER BY embedding <=> '[...]'
LIMIT 5;

-- Vacuum regularly for performance
VACUUM ANALYZE embeddings;
VACUUM ANALYZE documents;
```

---

## 🔄 Migration Strategy

### Initial Migration (schema.sql)

```sql
-- migrations/001_initial_schema.sql

-- Create tables in order (respecting foreign keys)
CREATE TABLE tenants (...);
CREATE TABLE documents (...);
CREATE TABLE embeddings (...);
CREATE TABLE conversations (...);
CREATE TABLE messages (...);

-- Create indexes
CREATE INDEX ...;

-- Create functions
CREATE FUNCTION ...;

-- Create triggers
CREATE TRIGGER ...;
```

### Version Control

```bash
migrations/
├── 001_initial_schema.sql
├── 002_add_widget_settings.sql
├── 003_add_soft_delete.sql
└── 004_add_analytics_views.sql
```

### Migration Tool (Simple Version)

```typescript
// scripts/migrate.ts
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function runMigrations() {
  const files = fs.readdirSync('./migrations').sort();
  
  for (const file of files) {
    const sql = fs.readFileSync(path.join('./migrations', file), 'utf8');
    console.log(`Running migration: ${file}`);
    await pool.query(sql);
  }
  
  console.log('Migrations complete!');
}

runMigrations();
```

---

## 💾 Backup Strategy

### Daily Backups (Production)

```bash
# Automated backup script
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# With compression
pg_dump $DATABASE_URL | gzip > backup_$(date +%Y%m%d).sql.gz

# Restore
gunzip < backup_20241025.sql.gz | psql $DATABASE_URL
```

### Vercel Postgres Backups

Vercel Postgres includes automatic daily backups with point-in-time recovery.

---

## 📊 Example Data

### Sample Tenant

```sql
INSERT INTO tenants (id, name, email, password_hash, api_key, company_name, chatbot_name)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'John Doe',
  'john@example.com',
  '$2b$10$...',  -- bcrypt hash of 'password123'
  'tk_1234567890abcdef1234567890abcdef',
  'Acme Corporation',
  'Acme Assistant'
);
```

### Sample Document

```sql
INSERT INTO documents (id, tenant_id, filename, file_type, file_size, status, content, chunk_count)
VALUES (
  '660e8400-e29b-41d4-a716-446655440000',
  '550e8400-e29b-41d4-a716-446655440000',
  'product_catalog.pdf',
  'pdf',
  2457600,
  'completed',
  'Our products include...',
  15
);
```

### Sample Embedding

```sql
INSERT INTO embeddings (tenant_id, document_id, content, embedding, metadata)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  '660e8400-e29b-41d4-a716-446655440000',
  'Our flagship product is the X2000, featuring...',
  '[0.123, -0.456, 0.789, ...]',  -- 1536 dimensions
  '{"page": 3, "section": "Products"}'::jsonb
);
```

---

## 🎯 Database Checklist

**Weekend 1 Setup:**
- [ ] PostgreSQL 15+ installed (or Vercel Postgres)
- [ ] pgvector extension enabled
- [ ] All tables created
- [ ] Indexes created
- [ ] Foreign keys configured
- [ ] Triggers setup
- [ ] Sample data inserted for testing

**Weekend 2 Additions:**
- [ ] Add widget_settings column
- [ ] Add source field to conversations
- [ ] Optimize vector index

**Production Readiness:**
- [ ] Backups configured
- [ ] Connection pooling setup
- [ ] Monitoring enabled
- [ ] Query performance optimized
- [ ] Data retention policy defined

---

**Database design complete and ready for implementation! 🚀**

_Last updated: Oct 25, 2024_
