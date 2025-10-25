# Technology Stack & Decisions

## 📚 Complete Tech Stack

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js** | 14.x | React framework with App Router |
| **React** | 18.x | UI library |
| **TypeScript** | 5.x | Type safety |
| **TailwindCSS** | 3.x | Utility-first CSS |
| **shadcn/ui** | Latest | Pre-built components |
| **Lucide React** | Latest | Icon library |
| **React Dropzone** | 14.x | File upload UI |

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js API Routes** | 14.x | Serverless API endpoints |
| **Node.js** | 18+ | JavaScript runtime |
| **PostgreSQL** | 15+ | Relational database |
| **pgvector** | 0.5+ | Vector similarity search |

### AI & ML

| Technology | Version | Purpose |
|-----------|---------|---------|
| **OpenAI API** | 4.x | LLM and embeddings |
| **GPT-4o-mini** | Latest | Chat completions |
| **text-embedding-3-small** | Latest | Text embeddings (1536 dims) |

### Authentication & Security

| Technology | Version | Purpose |
|-----------|---------|---------|
| **JWT** | 9.x | Token-based auth |
| **bcryptjs** | 2.x | Password hashing |
| **Zod** | 3.x | Schema validation |

### File Processing

| Technology | Version | Purpose |
|-----------|---------|---------|
| **pdf-parse** | 1.x | PDF text extraction |
| **mammoth** | 1.x | DOCX text extraction |
| **Node.js fs** | Built-in | TXT/MD reading |

### Deployment & Infrastructure

| Technology | Purpose |
|-----------|---------|
| **Vercel** | Frontend & API hosting |
| **Vercel Postgres** | Managed PostgreSQL |
| **Docker** | Local development |
| **Docker Compose** | Multi-container setup |

### Development Tools

| Technology | Purpose |
|-----------|---------|
| **ESLint** | Code linting |
| **Prettier** | Code formatting |
| **Git** | Version control |
| **VS Code** | Recommended editor |

---

## 🎯 Key Technical Decisions

### 1. Why Next.js over Separate Frontend/Backend?

**Decision**: Use Next.js for both frontend and backend

**Reasoning**:
- ✅ Single deployment (Vercel)
- ✅ No CORS issues between frontend/backend
- ✅ Shared TypeScript types
- ✅ Faster development (one codebase)
- ✅ Better DX (Developer Experience)
- ✅ Automatic code splitting
- ✅ Built-in API routes

**Tradeoffs**:
- ⚠️ Tightly coupled (harder to separate later)
- ⚠️ Limited to JavaScript ecosystem
- ⚠️ Can't scale frontend/backend independently (though rarely needed)

**Alternative Considered**: FastAPI (Python) backend
- Rejected because: adds deployment complexity, separate codebase, CORS setup needed
- Would only be better if: doing heavy ML computation locally

---

### 2. Why PostgreSQL + pgvector over ChromaDB/Pinecone?

**Decision**: Use PostgreSQL with pgvector extension

**Reasoning**:
- ✅ All data in one database (relational + vectors)
- ✅ Production-ready from day 1
- ✅ Easy hosting (Vercel, Supabase, Railway, etc.)
- ✅ ACID transactions
- ✅ Better multi-tenant isolation
- ✅ SQL expertise transferable
- ✅ No additional services to manage

**Tradeoffs**:
- ⚠️ Slightly slower vector search than specialized DBs (negligible for <100k vectors)
- ⚠️ Need to manage indexes manually

**Alternatives Considered**:
- **ChromaDB**: Easier setup, but requires separate deployment, less mature for production
- **Pinecone**: Cloud-only, costs money, adds external dependency
- **Weaviate**: Overkill for this use case, more complex setup

---

### 3. Why OpenAI API over Local Models?

**Decision**: Use OpenAI API (GPT-4o-mini + text-embedding-3-small) with abstraction layer

**Reasoning**:
- ✅ Faster development (no model management)
- ✅ Better quality responses
- ✅ Reliable and fast
- ✅ No GPU infrastructure needed
- ✅ Automatic updates and improvements
- ✅ Cost-effective for MVP ($0.15/1M tokens input)
- ✅ **Provider abstraction allows easy switching**

**Tradeoffs**:
- ⚠️ API costs scale with usage
- ⚠️ Requires internet connection
- ⚠️ Data sent to OpenAI (privacy consideration)
- ⚠️ Rate limits apply

**Alternatives Considered**:
- **Local LLMs (Llama 3, Mistral)**: Complex setup, need GPU, harder to scale
- **Anthropic Claude**: Similar to OpenAI, slightly more expensive
- **Google Gemini**: Less mature API, fewer features

**Architecture**: LLM provider abstraction layer (ILLMProvider interface) allows switching between OpenAI, Anthropic, or local models without changing application code. See [LLM_ADAPTER_PATTERN.md](./LLM_ADAPTER_PATTERN.md)

---

### 4. Why JWT over Sessions?

**Decision**: Use JWT tokens for authentication

**Reasoning**:
- ✅ Stateless (no session storage needed)
- ✅ Easy to scale horizontally
- ✅ Works across domains (widget, extension)
- ✅ Self-contained (includes user info)
- ✅ Standard and well-understood

**Tradeoffs**:
- ⚠️ Can't invalidate tokens server-side (until expiry)
- ⚠️ Token size larger than session ID
- ⚠️ Need to handle refresh tokens for long sessions

**Alternative Considered**: Server-side sessions
- Rejected because: requires session storage (Redis), harder to scale

---

### 5. Why Vanilla JavaScript Widget over React?

**Decision**: Build embeddable widget with vanilla JavaScript

**Reasoning**:
- ✅ Works on any website (WordPress, static HTML, etc.)
- ✅ No framework conflicts
- ✅ Smaller bundle size (~50KB vs 200KB+)
- ✅ Faster load time
- ✅ Better compatibility

**Tradeoffs**:
- ⚠️ More manual DOM manipulation
- ⚠️ Less developer-friendly than React

**Alternative Considered**: React widget
- Rejected because: version conflicts, larger bundle, overkill for simple chat UI

---

### 6. Why App Router over Pages Router?

**Decision**: Use Next.js 14 App Router

**Reasoning**:
- ✅ Modern architecture
- ✅ Better performance (React Server Components)
- ✅ Improved data fetching
- ✅ Layout system
- ✅ Future-proof

**Tradeoffs**:
- ⚠️ Newer (less community resources)
- ⚠️ Different patterns from Pages Router

---

### 7. Why Vercel over AWS/GCP?

**Decision**: Deploy to Vercel

**Reasoning**:
- ✅ Zero-config deployment
- ✅ Built for Next.js
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Free tier generous
- ✅ Managed PostgreSQL
- ✅ Git integration
- ✅ Preview deployments

**Tradeoffs**:
- ⚠️ Vendor lock-in
- ⚠️ Serverless limitations (execution time, memory)

**Alternatives Considered**:
- **AWS**: More control, but complex setup
- **Railway**: Good alternative, similar simplicity
- **DigitalOcean**: Need to manage infrastructure

---

### 8. Why bcrypt over Argon2?

**Decision**: Use bcrypt for password hashing

**Reasoning**:
- ✅ Industry standard
- ✅ Well-tested library
- ✅ Good enough security for MVP
- ✅ Easy to implement

**Tradeoffs**:
- ⚠️ Argon2 technically more secure (but marginal)

---

### 9. Why LLM Provider Abstraction Layer?

**Decision**: Abstract LLM provider behind ILLMProvider interface

**Reasoning**:
- ✅ **Future-proof**: Easy to switch providers (OpenAI → Anthropic → Local)
- ✅ **Cost optimization**: Use cheaper models for simple tasks
- ✅ **Vendor independence**: Not locked to single provider
- ✅ **Testing**: Mock providers for unit tests
- ✅ **Development**: Use local models without API costs
- ✅ **Per-tenant configuration**: Each tenant can choose their provider
- ✅ **Fallback logic**: Automatic fallback if primary fails
- ✅ **A/B testing**: Compare different models easily

**Tradeoffs**:
- ⚠️ Slightly more code upfront (worth it for flexibility)
- ⚠️ Need to maintain multiple provider implementations

**Implementation**:
```typescript
// Application code uses interface, not concrete provider
const llmProvider = LLMProviderFactory.createFromEnv();
const embedding = await llmProvider.generateEmbedding(text);
const response = await llmProvider.generateChatCompletion(messages);
```

**Benefits Realized**:
- Switch from OpenAI to Anthropic: Change 1 env variable
- Add local Ollama support: Implement ILLMProvider once
- Test without API calls: Inject mock provider
- Compare costs: Track usage per provider

**See**: [LLM_ADAPTER_PATTERN.md](./LLM_ADAPTER_PATTERN.md) for full implementation

---

## 📦 Package Versions (Locked)

```json
{
  "next": "^14.2.0",
  "react": "^18.3.0",
  "pg": "^8.11.3",
  "pgvector": "^0.1.8",
  "openai": "^4.28.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "zod": "^3.22.4",
  "tailwindcss": "^3.4.0"
}
```

Use exact versions in production for stability.

---

## 🔐 Security Stack

### Input Validation
- **Zod** - Schema validation for all inputs
- **Sanitization** - XSS prevention (built into React)

### Authentication
- **JWT** - Token-based auth (7 day expiry)
- **bcrypt** - Password hashing (10 rounds)
- **API Keys** - UUID-based tenant keys

### Database Security
- **Parameterized queries** - SQL injection prevention
- **Row-level security** - Multi-tenant isolation
- **Indexes** - tenant_id on all queries

### API Security
- **CORS** - Configured for widget domains
- **Rate limiting** - 100 req/hour for widgets
- **HTTPS only** - Enforced in production

---

## 📊 Performance Stack

### Caching Strategy (Future)

```
┌─────────────────────────────────────┐
│          Client Browser             │
│  Cache: React Query (5 min)        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│          Vercel Edge                │
│  Cache: Static assets (forever)     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│        Next.js Server               │
│  Cache: Tenant profiles (Redis)     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│        PostgreSQL                   │
│  Cache: Hot embeddings (in-memory)  │
└─────────────────────────────────────┘
```

### Database Indexes

```sql
-- Critical for performance
CREATE INDEX idx_embeddings_vector 
  USING ivfflat (embedding vector_cosine_ops);

-- Multi-tenant filtering
CREATE INDEX idx_embeddings_tenant ON embeddings(tenant_id);
CREATE INDEX idx_documents_tenant ON documents(tenant_id);
```

### Query Optimization
- Vector search limited to 5 results
- Pagination on all list endpoints
- Lazy loading for large text content
- Connection pooling (max 20 connections)

---

## 🧪 Testing Stack (Weekend 3+)

### Testing Libraries

```json
{
  "jest": "^29.0.0",
  "testing-library/react": "^14.0.0",
  "@playwright/test": "^1.40.0",
  "supertest": "^6.3.0"
}
```

### Testing Strategy

```
Unit Tests (Jest)
├── lib/embedding.test.ts
├── lib/rag.test.ts
└── lib/auth.test.ts

Integration Tests (Jest + Supertest)
├── api/auth.test.ts
├── api/documents.test.ts
└── api/chat.test.ts

E2E Tests (Playwright)
├── auth.spec.ts
├── upload.spec.ts
└── chat.spec.ts
```

---

## 🛠️ Development Environment

### Required Tools

```bash
# Node.js 18+
node --version  # v18.0.0+

# Docker Desktop
docker --version  # 20.0.0+

# Git
git --version  # 2.0.0+
```

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "ms-azuretools.vscode-docker"
  ]
}
```

### Environment Variables

```bash
# Required
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
JWT_SECRET=...

# Optional
NODE_ENV=development
LOG_LEVEL=debug
RATE_LIMIT_ENABLED=false
```

---

## 📈 Monitoring & Observability (Future)

### Logging
- **Development**: Console logs
- **Production**: Vercel logs + external service (LogRocket, Sentry)

### Metrics
- **Performance**: Vercel Analytics
- **Errors**: Sentry
- **Database**: Vercel Postgres insights

### Alerting
- Uptime monitoring: UptimeRobot
- Error alerts: Sentry
- Performance degradation: Vercel

---

## 🔄 Upgrade Path

### From MVP to Scale

**Current (Weekend 1)**:
- Single PostgreSQL instance
- Serverless functions
- No caching

**Next (1000+ users)**:
- Redis for caching
- Database read replicas
- Background job processing (BullMQ)

**Scale (10000+ users)**:
- Elastic search for keyword search
- Dedicated vector DB (Pinecone/Weaviate)
- Kubernetes deployment
- Multi-region setup

---

## 💰 Cost Estimates

### Development (Free)
- Next.js: Free
- PostgreSQL (Docker): Free
- OpenAI API: ~$5/month (testing)

### Production (Small Scale)
- Vercel: Free tier (100GB bandwidth)
- Vercel Postgres: $24/month (10GB)
- OpenAI API: ~$50-100/month (1000 chats)
- **Total**: ~$75-125/month

### Production (Medium Scale)
- Vercel Pro: $20/month
- Vercel Postgres: $90/month (50GB)
- OpenAI API: ~$500/month (10k chats)
- **Total**: ~$610/month

---

## 🎓 Learning Resources

### Required Knowledge
1. **TypeScript**: 80% of codebase
2. **React**: Frontend components
3. **Next.js**: App Router, API Routes
4. **PostgreSQL**: Basic SQL queries
5. **Git**: Version control

### Nice to Have
1. Vector databases
2. RAG architecture
3. LLM prompt engineering
4. Docker basics
5. Vercel deployment

### Recommended Learning Path
1. [Next.js Tutorial](https://nextjs.org/learn) - 4 hours
2. [TypeScript Handbook](https://www.typescriptlang.org/docs/) - 2 hours
3. [pgvector Guide](https://github.com/pgvector/pgvector) - 1 hour
4. [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings) - 1 hour
5. [RAG Tutorial](https://js.langchain.com/docs/use_cases/question_answering/) - 2 hours

**Total**: ~10 hours of learning before starting

---

## ✅ Technology Decision Checklist

When choosing a technology, consider:

- [ ] Does it solve our problem?
- [ ] Is it production-ready?
- [ ] Can we deploy it easily?
- [ ] Is the learning curve reasonable?
- [ ] Is it well-documented?
- [ ] Does it have active maintenance?
- [ ] Can it scale with us?
- [ ] What's the cost (time + money)?
- [ ] Can we swap it later if needed?

---

## 🚀 Tech Stack Evolution

### v1.0 (Weekend 1) - Current
- Next.js + PostgreSQL + OpenAI
- Simple, fast, works

### v2.0 (Week 2) - Widget
- + Vanilla JS widget
- + Chrome extension
- Same backend

### v3.0 (Month 1) - Scale
- + Redis caching
- + Background jobs
- + Advanced analytics

### v4.0 (Quarter 1) - Enterprise
- + Multi-region
- + Dedicated DBs
- + Advanced monitoring

---

**This tech stack is optimized for:**
- ✅ Speed of development (Weekend MVP)
- ✅ Easy deployment (Vercel)
- ✅ Future flexibility (can swap components)
- ✅ Cost-effectiveness (Free/cheap for MVP)
- ✅ Learning opportunity (modern stack)

**Not optimized for:**
- ❌ Maximum performance (not needed yet)
- ❌ Complete control (using managed services)
- ❌ Minimal costs (paying for convenience)

_Last updated: Oct 25, 2024_
