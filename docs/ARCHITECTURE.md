# TenantChat AI - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                        │
│                                                               │
│  ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │    Tenant      │  │   Embedded   │  │     Chrome      │ │
│  │   Dashboard    │  │    Widget    │  │   Extension     │ │
│  │  (Next.js UI)  │  │  (Vanilla JS)│  │   (Manifest v3) │ │
│  └────────┬───────┘  └──────┬───────┘  └────────┬────────┘ │
│           │                 │                    │          │
└───────────┼─────────────────┼────────────────────┼──────────┘
            │                 │                    │
            └─────────────────┼────────────────────┘
                              │
                    HTTPS     │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                       │
│                                                               │
│                    Next.js API Routes                        │
│                                                               │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │      Auth      │  │   Documents    │  │     Chat     │  │
│  │   /api/auth/*  │  │ /api/documents │  │  /api/chat   │  │
│  └────────┬───────┘  └────────┬───────┘  └──────┬───────┘  │
│           │                   │                  │          │
│           └───────────────────┼──────────────────┘          │
│                               │                             │
└───────────────────────────────┼─────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                       BUSINESS LOGIC                         │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Authentication│  │ File Parser  │  │   RAG Engine     │  │
│  │   (JWT/bcrypt)│  │ (PDF/DOCX)   │  │  (Embeddings)    │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│                                                               │
└───────────────┬────────────────────────────┬─────────────────┘
                │                            │
        ┌───────┴────────┐          ┌────────┴────────┐
        ▼                            ▼
┌────────────────┐          ┌─────────────────────────┐
│   PostgreSQL   │          │      OpenAI API         │
│   + pgvector   │          │                         │
│                │          │  - GPT-4o-mini          │
│  - tenants     │          │  - text-embedding-3-    │
│  - documents   │          │    small                │
│  - embeddings  │          │                         │
│  - messages    │          └─────────────────────────┘
└────────────────┘
```

---

## 📐 Component Architecture

### Dashboard (Weekend 1)

```
┌─────────────────────────────────────────────────────────────┐
│                      Dashboard Layout                        │
│                                                               │
│  ┌─────────────────────────────┬─────────────────────────┐  │
│  │       Left Panel (60%)       │   Right Panel (40%)     │  │
│  │                              │                         │  │
│  │  ┌────────────────────────┐ │  ┌──────────────────┐  │  │
│  │  │ 1. Company Info Form   │ │  │  4. Chat Tester  │  │  │
│  │  │    - CompanyInfoForm   │ │  │     - ChatTester │  │  │
│  │  │    - Input fields      │ │  │     - MessageList│  │  │
│  │  │    - Save button       │ │  │     - InputField │  │  │
│  │  └────────────────────────┘ │  │     - DebugPanel │  │  │
│  │                              │  └──────────────────┘  │  │
│  │  ┌────────────────────────┐ │                         │  │
│  │  │ 2. File Upload         │ │  ┌──────────────────┐  │  │
│  │  │    - FileUpload        │ │  │ Widget Settings  │  │  │
│  │  │    - DropZone          │ │  │  - Customization │  │  │
│  │  │    - Progress          │ │  │  - Embed Code    │  │  │
│  │  └────────────────────────┘ │  └──────────────────┘  │  │
│  │                              │                         │  │
│  │  ┌────────────────────────┐ │                         │  │
│  │  │ 3. Document List       │ │                         │  │
│  │  │    - DocumentList      │ │                         │  │
│  │  │    - DocumentCard[]    │ │                         │  │
│  │  │    - Pagination        │ │                         │  │
│  │  └────────────────────────┘ │                         │  │
│  └──────────────────────────────┴─────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Widget (Weekend 2)

```
┌──────────────────────────────────────────┐
│          Customer Website                │
│                                          │
│  Website Content...                      │
│                                          │
│                                          │
│                            ┌──────────┐ │
│                            │  Chat    │ │
│                            │  Widget  │ │
│                            │  (iframe)│ │
│                            │          │ │
│                            │  ┌────┐  │ │
│                            │  │ 💬 │  │ │
│                            │  └────┘  │ │
│                            └──────────┘ │
└──────────────────────────────────────────┘

Widget Components:
- FloatingButton.ts
- ChatWindow.ts
- MessageList.ts
- InputField.ts
- API Client
```

### Chrome Extension (Weekend 2)

```
┌─────────────────────────────────────────┐
│        Chrome Extension                 │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │      Popup UI (popup.html)      │   │
│  │                                 │   │
│  │  ┌──────────────────────────┐  │   │
│  │  │   Login / Chat Interface │  │   │
│  │  │   - Popup.tsx            │  │   │
│  │  │   - ChatInterface.tsx    │  │   │
│  │  └──────────────────────────┘  │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  Background Service Worker      │   │
│  │  - API calls                    │   │
│  │  - State management             │   │
│  │  - Message passing              │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  Content Script (Optional)      │   │
│  │  - Inject button on pages       │   │
│  │  - Communicate with background  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### User Registration Flow

```
User → Register Page → /api/auth/register
                             ↓
                    1. Validate input
                    2. Hash password (bcrypt)
                    3. Generate API key (UUID)
                    4. Insert into DB
                    5. Create JWT token
                             ↓
                    Return: { user, token }
                             ↓
User ← Dashboard ← Set cookie/localStorage
```

### File Upload & Embedding Flow

```
User → Drag & Drop File → /api/documents/upload
                                  ↓
                         1. Validate file type/size
                         2. Save file metadata to DB
                         3. Extract text content
                                  ↓
                         ┌────────┴────────┐
                    PDF  │    DOCX    TXT  │  MD
                         │                 │
                    pdf-parse  mammoth  fs.readFile
                         │                 │
                         └────────┬────────┘
                                  ↓
                         4. Chunk text (800 chars)
                                  ↓
                         5. Generate embeddings
                            (OpenAI API batch)
                                  ↓
                         6. Store in pgvector
                         7. Update status: completed
                                  ↓
                         Return: { document, chunks }
                                  ↓
User ← Dashboard ← Show success notification
```

### Chat (RAG) Flow

```
User → Chat Input → /api/chat/test
                         ↓
              1. Get tenant_id from JWT
              2. Generate question embedding
                         ↓
              3. Vector similarity search
                 SELECT * FROM embeddings
                 WHERE tenant_id = ?
                 ORDER BY embedding <=> ?
                 LIMIT 5
                         ↓
              4. Retrieved chunks (context)
                         ↓
              5. Build prompt with context
                         ↓
              6. OpenAI Chat Completion
                 - System: "You are..."
                 - Context: chunks
                 - History: last 5 messages
                 - User: question
                         ↓
              7. Parse response & sources
                         ↓
              8. Save to conversations/messages
                         ↓
              Return: { message, sources }
                         ↓
User ← Chat UI ← Display with citations
```

### Widget Chat Flow (Weekend 2)

```
Website Visitor → Widget Button → Chat Window Opens
                                        ↓
                         1. Load tenant config
                            (from widget init)
                                        ↓
User types message → /api/chat (with API key)
                                        ↓
                         Same RAG flow as above
                         (but use api_key auth)
                                        ↓
                         Return response
                                        ↓
Visitor ← Widget ← Display message
```

---

## 🗄️ Database Architecture

### Entity Relationship Diagram

```
┌─────────────────┐
│    tenants      │
│─────────────────│
│ id (PK)         │
│ name            │
│ email (UNIQUE)  │
│ password_hash   │
│ api_key (UNIQUE)│
│ created_at      │
└────────┬────────┘
         │
         │ 1:N
         │
         ├─────────────────────┐
         │                     │
         ▼                     ▼
┌─────────────────┐   ┌──────────────────┐
│   documents     │   │  conversations   │
│─────────────────│   │──────────────────│
│ id (PK)         │   │ id (PK)          │
│ tenant_id (FK)  │   │ tenant_id (FK)   │
│ filename        │   │ session_id       │
│ file_type       │   │ created_at       │
│ status          │   └────────┬─────────┘
│ content         │            │
│ created_at      │            │ 1:N
└────────┬────────┘            │
         │                     ▼
         │ 1:N        ┌─────────────────┐
         │            │    messages     │
         ▼            │─────────────────│
┌─────────────────┐  │ id (PK)         │
│   embeddings    │  │ conversation_id │
│─────────────────│  │ role            │
│ id (PK)         │  │ content         │
│ tenant_id (FK)  │  │ sources (JSON)  │
│ document_id (FK)│  │ created_at      │
│ content         │  └─────────────────┘
│ embedding       │
│ metadata (JSON) │
│ created_at      │
└─────────────────┘

Indexes:
- embeddings.embedding (ivfflat for vector search)
- embeddings.tenant_id (multi-tenant filtering)
- documents.tenant_id
- conversations.tenant_id
- messages.conversation_id
```

---

## 🔌 API Architecture

### RESTful API Design

```
Authentication
├── POST   /api/auth/register
├── POST   /api/auth/login
├── POST   /api/auth/logout
└── GET    /api/auth/me

Tenant Management
├── GET    /api/tenant/profile
├── PUT    /api/tenant/profile
└── POST   /api/tenant/regenerate-key

Documents
├── POST   /api/documents/upload
├── GET    /api/documents/list
├── GET    /api/documents/:id
├── DELETE /api/documents/:id
└── POST   /api/documents/:id/reprocess

Chat
├── POST   /api/chat/test         (Dashboard)
├── POST   /api/chat               (Widget)
└── GET    /api/chat/history

Widget (Future)
├── GET    /api/widget/config
└── PUT    /api/widget/settings

Analytics (Future)
├── GET    /api/analytics/overview
├── GET    /api/analytics/conversations
└── GET    /api/analytics/popular-questions
```

### Authentication Strategies

**Dashboard (JWT)**
```
Request Headers:
  Authorization: Bearer <jwt_token>

JWT Payload:
  {
    tenant_id: "uuid",
    email: "tenant@example.com",
    iat: 1234567890,
    exp: 1234657890
  }
```

**Widget/Extension (API Key)**
```
Request Headers:
  X-API-Key: <tenant_api_key>

Or Query Parameter:
  ?api_key=<tenant_api_key>
```

---

## 🔐 Security Architecture

### Multi-Tenant Data Isolation

Every database query includes tenant filtering:

```typescript
// Example: Get documents for tenant
async function getDocuments(tenantId: string) {
  return await db.query(
    'SELECT * FROM documents WHERE tenant_id = $1',
    [tenantId]
  );
}

// Example: Vector search with tenant filter
async function searchEmbeddings(tenantId: string, embedding: number[]) {
  return await db.query(`
    SELECT * FROM embeddings
    WHERE tenant_id = $1
    ORDER BY embedding <=> $2
    LIMIT 5
  `, [tenantId, JSON.stringify(embedding)]);
}
```

### Authentication Middleware

```typescript
// src/lib/auth.ts
export async function requireAuth(request: Request) {
  const token = request.headers.get('Authorization')?.split(' ')[1];
  
  if (!token) {
    throw new Error('Unauthorized');
  }
  
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  return payload.tenant_id;
}

// Usage in API route
export async function POST(request: Request) {
  const tenantId = await requireAuth(request);
  
  // Now use tenantId for all queries
  const documents = await getDocuments(tenantId);
  
  return Response.json({ documents });
}
```

### Input Validation

```typescript
// src/lib/validation.ts
import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const UploadSchema = z.object({
  file: z.instanceof(File),
  type: z.enum(['pdf', 'docx', 'txt', 'md']),
  size: z.number().max(10 * 1024 * 1024), // 10MB
});
```

---

## 🚀 Deployment Architecture

### Weekend 1 Deployment (Vercel)

```
┌─────────────────────────────────────┐
│           Vercel Platform            │
│                                      │
│  ┌────────────────────────────────┐ │
│  │      Next.js Application       │ │
│  │  - Frontend (React)            │ │
│  │  - API Routes (Serverless)     │ │
│  │  - Static Assets               │ │
│  └────────────────────────────────┘ │
│                                      │
│  Regions: Auto (Global Edge)        │
│  CDN: Automatic                     │
│  SSL: Automatic (Let's Encrypt)     │
└──────────────┬──────────────────────┘
               │
               ├─────────────────┐
               │                 │
               ▼                 ▼
    ┌──────────────────┐  ┌─────────────┐
    │ Vercel Postgres  │  │  OpenAI API │
    │  - pgvector      │  │  - Cloud    │
    │  - Managed DB    │  │             │
    └──────────────────┘  └─────────────┘

Domain: https://your-app.vercel.app
Custom: https://your-domain.com (optional)
```

### Weekend 2 Additions

```
┌────────────────────────────────┐
│      Static CDN (Widget)       │
│                                │
│  https://cdn.your-domain.com/  │
│  └── widget.js                 │
└────────────────────────────────┘

┌────────────────────────────────┐
│    Chrome Web Store            │
│                                │
│  - Extension Package (.zip)    │
│  - Auto-updates enabled        │
└────────────────────────────────┘
```

---

## 📊 Performance Architecture

### Caching Strategy

```typescript
// Weekend 1: No caching (simplicity)
// Weekend 3+: Add caching

// 1. Tenant Profile (Redis)
cache.set(`tenant:${tenantId}`, profile, 3600);

// 2. Embeddings (In-memory for hot docs)
const hotDocs = new Map<string, Embedding[]>();

// 3. Chat History (Session storage)
cache.set(`chat:${sessionId}`, messages, 1800);
```

### Database Optimization

```sql
-- Indexes for performance
CREATE INDEX idx_embeddings_tenant ON embeddings(tenant_id);
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_documents_tenant ON documents(tenant_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_conversations_tenant ON conversations(tenant_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
```

### Rate Limiting (Weekend 2)

```typescript
// Simple in-memory rate limiting
const rateLimits = new Map<string, number>();

function checkRateLimit(apiKey: string): boolean {
  const count = rateLimits.get(apiKey) || 0;
  
  if (count > 100) { // 100 requests per hour
    return false;
  }
  
  rateLimits.set(apiKey, count + 1);
  return true;
}
```

---

## 🧩 Code Organization

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (grouped route)
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/         # Dashboard pages
│   │   ├── page.tsx       # Main dashboard
│   │   ├── analytics/
│   │   └── settings/
│   ├── api/               # API routes
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── documents/
│   │   └── tenant/
│   └── layout.tsx         # Root layout
│
├── components/            # React components
│   ├── dashboard/        # Dashboard-specific
│   │   ├── CompanyInfoForm.tsx
│   │   ├── FileUpload.tsx
│   │   ├── DocumentList.tsx
│   │   └── ChatTester.tsx
│   ├── auth/             # Auth components
│   └── ui/               # shadcn/ui components
│
├── lib/                   # Business logic
│   ├── db.ts             # Database client
│   ├── llm/              # LLM Provider Abstraction
│   │   ├── types.ts      # ILLMProvider interface
│   │   ├── factory.ts    # Provider factory
│   │   └── providers/    # Provider implementations
│   │       ├── openai.ts
│   │       ├── anthropic.ts (future)
│   │       └── ollama.ts (future)
│   ├── embedding.ts      # Embedding generation
│   ├── rag.ts            # RAG implementation
│   ├── auth.ts           # Auth utilities
│   ├── fileProcessing.ts # File parsers
│   └── validation.ts     # Zod schemas
│
└── types/                 # TypeScript types
    └── index.ts          # Shared types
```

### Shared Types

```typescript
// src/types/index.ts

export interface Tenant {
  id: string;
  name: string;
  email: string;
  api_key: string;
  created_at: Date;
}

export interface Document {
  id: string;
  tenant_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  status: 'processing' | 'completed' | 'failed';
  content: string;
  created_at: Date;
}

export interface Embedding {
  id: string;
  tenant_id: string;
  document_id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, any>;
  created_at: Date;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  created_at: Date;
}

export interface Source {
  document_id: string;
  filename: string;
  chunk: string;
  score: number;
}
```

---

## 🔄 State Management

### Dashboard State (React Context)

```typescript
// src/contexts/TenantContext.tsx
export const TenantContext = createContext({
  tenant: null,
  documents: [],
  isLoading: false,
  refetch: () => {},
});

// Usage in components
const { tenant, documents } = useContext(TenantContext);
```

### Widget State (Vanilla JS)

```javascript
// widget/src/state.js
class WidgetState {
  constructor() {
    this.messages = [];
    this.isOpen = false;
    this.isLoading = false;
  }
  
  addMessage(message) {
    this.messages.push(message);
    this.notify();
  }
  
  notify() {
    // Trigger re-render
  }
}
```

---

## 🧪 Testing Architecture (Future)

```
tests/
├── unit/
│   ├── lib/
│   │   ├── embedding.test.ts
│   │   ├── rag.test.ts
│   │   └── auth.test.ts
│   └── components/
│       └── ChatTester.test.tsx
│
├── integration/
│   ├── api/
│   │   ├── auth.test.ts
│   │   ├── documents.test.ts
│   │   └── chat.test.ts
│   └── db/
│       └── queries.test.ts
│
└── e2e/
    ├── dashboard.spec.ts
    ├── upload.spec.ts
    └── chat.spec.ts
```

---

## 🎯 Architecture Principles

1. **Separation of Concerns**
   - UI components ≠ Business logic
   - API routes ≠ Data access
   - Clear boundaries

2. **Single Source of Truth**
   - Database = source of truth
   - API = single interface
   - No duplicate state

3. **Stateless API**
   - Each request independent
   - No server-side session state
   - Easy to scale

4. **Fail Fast**
   - Validate at boundaries
   - Clear error messages
   - Graceful degradation

5. **Progressive Enhancement**
   - Weekend 1: Core features
   - Weekend 2: Extensions
   - Weekend 3+: Advanced features

6. **Provider Abstraction** (NEW)
   - LLM provider abstracted via interface
   - Easy to switch between OpenAI, Anthropic, local models
   - Future-proof and vendor-independent
   - See [LLM_ADAPTER_PATTERN.md](./LLM_ADAPTER_PATTERN.md)

---

**This architecture is designed to be:**
- ✅ Simple to start (Weekend 1)
- ✅ Easy to extend (Weekend 2+)
- ✅ Production-ready
- ✅ Maintainable
- ✅ Scalable

_Last updated: Oct 25, 2024_
