# TenantChat AI - Complete Project Plan

## 📋 Overview

This document outlines the complete implementation plan for TenantChat AI, broken down into manageable weekend sprints.

---

## 🎯 Weekend 1: Core MVP (Dashboard)

**Goal**: Build fully functional tenant dashboard with RAG chatbot testing.

**Duration**: 25-30 hours (Fri evening - Sun evening)

### Phase 1: Foundation (4-6 hours)

**Objective**: Setup project infrastructure and database

#### Tasks
- [ ] Initialize Next.js 14 project with TypeScript
- [ ] Setup TailwindCSS and shadcn/ui
- [ ] Create Docker Compose for PostgreSQL + pgvector
- [ ] Create database schema and tables
- [ ] Setup environment variables
- [ ] Install core dependencies
- [ ] **Create LLM provider abstraction layer**

#### Dependencies to Install
```bash
# Core
npm install pg pgvector openai

# Authentication
npm install bcryptjs jsonwebtoken
npm install -D @types/bcryptjs @types/jsonwebtoken

# File Processing
npm install pdf-parse mammoth

# UI
npm install react-dropzone lucide-react

# Utilities
npm install zod class-variance-authority clsx tailwind-merge
```

#### LLM Provider Setup (NEW)
- [ ] Create `src/lib/llm/types.ts` (ILLMProvider interface)
- [ ] Create `src/lib/llm/factory.ts` (Provider factory)
- [ ] Create `src/lib/llm/providers/openai.ts` (OpenAI implementation)
- [ ] Update environment variables for provider config

#### Deliverables
- ✅ Running Next.js application
- ✅ PostgreSQL database with pgvector
- ✅ All tables created
- ✅ Environment configured
- ✅ **LLM provider abstraction ready**

---

### Phase 2: Authentication System (3-4 hours)

**Objective**: Tenant registration, login, and session management

#### Tasks
- [ ] Create `tenants` table
- [ ] Build registration page UI
- [ ] Build login page UI
- [ ] Implement password hashing (bcrypt)
- [ ] Create JWT token generation/validation
- [ ] Build auth API routes:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
- [ ] Generate unique API key for each tenant
- [ ] Create auth middleware for protected routes
- [ ] Add session management

#### Deliverables
- ✅ Tenant can register
- ✅ Tenant can login
- ✅ Protected routes require authentication
- ✅ API key generated on registration

---

### Phase 3: Dashboard Layout (2-3 hours)

**Objective**: Create main dashboard with 4-component layout

#### Tasks
- [ ] Create dashboard layout component
- [ ] Setup split-screen design (60/40)
- [ ] Add navigation header
- [ ] Create component placeholders:
  - Company Info Form
  - File Upload Zone
  - Document List
  - Chat Tester
- [ ] Make layout responsive
- [ ] Add loading states

#### Deliverables
- ✅ Dashboard UI structure complete
- ✅ Navigation working
- ✅ Responsive design
- ✅ Ready for component implementation

---

### Phase 4: Company Info Component (1-2 hours)

**Objective**: Tenant can input and save company details

#### Tasks
- [ ] Create `CompanyInfoForm` component
- [ ] Add form fields:
  - Company Name
  - Chatbot Name
  - Complete Address
  - Email
  - Phone (optional)
  - Website (optional)
  - Description (optional)
- [ ] Implement form validation (Zod)
- [ ] Create API endpoint: `PUT /api/tenant/profile`
- [ ] Add save functionality
- [ ] Show success/error notifications

#### Deliverables
- ✅ Company info can be saved
- ✅ Data persists in database
- ✅ Validation works correctly

---

### Phase 5: File Upload System (4-5 hours)

**Objective**: Tenants can upload documents and generate embeddings

#### Tasks
- [ ] Create `FileUpload` component with drag & drop
- [ ] Implement file validation:
  - Supported types: PDF, DOCX, TXT, MD
  - Max size: 10MB per file
  - Multiple file upload
- [ ] Create upload API: `POST /api/documents/upload`
- [ ] Build file processing pipeline:
  - Extract text from PDF (pdf-parse)
  - Extract text from DOCX (mammoth)
  - Read TXT/MD files
- [ ] Implement text chunking strategy:
  - Chunk size: 800 characters
  - Overlap: 200 characters
- [ ] **Generate embeddings using LLM provider abstraction**:
  - Use `ILLMProvider.generateEmbeddings()` method
  - Batch processing (100 chunks per batch)
  - Provider-agnostic implementation
- [ ] Store in pgvector:
  - Chunks in `embeddings` table
  - Metadata in `documents` table
- [ ] Add progress tracking
- [ ] Handle errors gracefully

#### Deliverables
- ✅ Drag & drop upload working
- ✅ Multiple file types supported
- ✅ Embeddings generated via abstraction layer
- ✅ Progress feedback to user

---

### Phase 6: Document List Component (1-2 hours)

**Objective**: Display all uploaded documents with management options

#### Tasks
- [ ] Create `DocumentList` component
- [ ] Create API: `GET /api/documents/list`
- [ ] Display document cards with:
  - Filename
  - File type icon
  - Upload date
  - File size
  - Status badge (Processing/Completed/Failed)
  - Chunk count
- [ ] Add delete functionality: `DELETE /api/documents/:id`
- [ ] Add pagination or infinite scroll
- [ ] Show total storage used
- [ ] Add empty state

#### Deliverables
- ✅ All documents displayed
- ✅ Can delete documents
- ✅ Real-time status updates
- ✅ Clean UI with icons

---

### Phase 7: RAG Chat System (4-5 hours)

**Objective**: Implement core RAG logic for AI chat

#### Tasks
- [ ] **Create RAG service using LLM provider abstraction**
- [ ] Build vector similarity search function
- [ ] Create RAG pipeline:
  1. Receive user question
  2. Generate question embedding via `ILLMProvider.generateEmbedding()`
  3. Search pgvector (cosine similarity, top 5)
  4. Build context prompt
  5. Call `ILLMProvider.generateChatCompletion()`
  6. Return response + sources
- [ ] Implement conversation history:
  - Store in `conversations` and `messages` tables
  - Include last 5 messages in context
- [ ] Add source citation logic
- [ ] Handle edge cases:
  - No relevant documents found
  - Empty knowledge base
  - Provider API errors
- [ ] Add response streaming support (via `ILLMProvider.streamChatCompletion()`)

#### System Prompt Template
```
You are an AI assistant for {company_name}. Answer questions ONLY based on the provided context. If the answer is not in the context, say "I don't have that information in my knowledge base."

Context:
{retrieved_chunks}

Conversation History:
{chat_history}

User Question: {user_question}

Instructions:
- Be helpful and concise
- Only use information from the context
- Cite sources when possible
- Never make up information
```

#### Deliverables
- ✅ RAG pipeline working end-to-end
- ✅ Relevant documents retrieved
- ✅ Responses grounded in context
- ✅ Source citations included
- ✅ No hallucination

---

### Phase 8: Chat Testing Interface (2-3 hours)

**Objective**: Build real-time chat UI for testing

#### Tasks
- [ ] Create `ChatTester` component
- [ ] Build chat UI:
  - Message bubbles (user/assistant)
  - Input field
  - Send button
  - Auto-scroll to bottom
- [ ] Connect to `/api/chat/test`
- [ ] Display source citations:
  - Clickable document references
  - Show chunk preview on hover
- [ ] Add quick test questions:
  - "What services do you offer?"
  - "How can I contact support?"
  - "Tell me about your company"
- [ ] Add debug mode toggle:
  - Show retrieved chunks
  - Show confidence scores
  - Show token usage
  - Show response time
- [ ] Add clear chat button
- [ ] Store conversation in state

#### Deliverables
- ✅ Chat interface fully functional
- ✅ Real-time messaging
- ✅ Source citations visible
- ✅ Debug mode available
- ✅ Great UX

---

### Phase 9: Polish & Testing (2-3 hours)

**Objective**: Bug fixes, error handling, and final touches

#### Tasks
- [ ] Add loading states everywhere
- [ ] Implement error boundaries
- [ ] Add toast notifications
- [ ] Validate all forms
- [ ] Test edge cases:
  - Empty states
  - Large files
  - Many documents
  - Long conversations
- [ ] Add input sanitization
- [ ] Optimize database queries
- [ ] Add indexes where needed
- [ ] Test multi-tenant isolation
- [ ] Write basic README for setup

#### Deliverables
- ✅ No critical bugs
- ✅ Good error messages
- ✅ Professional UI/UX
- ✅ Ready for deployment

---

### Phase 10: Deployment (2-3 hours)

**Objective**: Deploy to production

#### Tasks
- [ ] Create Vercel account
- [ ] Setup Vercel Postgres database
- [ ] Configure environment variables
- [ ] Run migrations on production DB
- [ ] Deploy Next.js app to Vercel
- [ ] Test production deployment
- [ ] Setup custom domain (optional)
- [ ] Configure CORS for future widget
- [ ] Test end-to-end flow in production

#### Deliverables
- ✅ App live and accessible
- ✅ Database connected
- ✅ All features working
- ✅ HTTPS enabled

---

## 🎯 Weekend 1 Success Criteria

- [ ] Tenant can register and login
- [ ] Tenant can save company information
- [ ] Tenant can upload PDF, DOCX, TXT, MD files
- [ ] Files are processed and embedded automatically
- [ ] Tenant can see list of uploaded documents
- [ ] Tenant can test chatbot in dashboard
- [ ] Chatbot answers questions from uploaded docs
- [ ] Chatbot shows source citations
- [ ] Zero hallucination (grounded responses only)
- [ ] App deployed to production

**If all checked ✅ = Weekend 1 MVP SUCCESS! 🎉**

---

## 🔮 Weekend 2: Widget & Extension

**Goal**: Build embeddable widget and Chrome extension

**Duration**: 15-18 hours

### Phase 1: Embeddable Widget (6-8 hours)

#### Tasks
- [ ] Setup widget project (Vite + TypeScript)
- [ ] Build widget UI (floating button + chat window)
- [ ] Implement iframe/shadow DOM isolation
- [ ] Create widget API client
- [ ] Build widget configuration system
- [ ] Bundle as single JavaScript file
- [ ] Create embed code generator
- [ ] Add CORS support to API
- [ ] Test on multiple sites

#### Deliverables
- ✅ Working JavaScript widget
- ✅ Can be embedded on any site
- ✅ Styled and customizable
- ✅ Works with tenant API key

---

### Phase 2: Chrome Extension (6-8 hours)

#### Tasks
- [ ] Setup extension project structure
- [ ] Create manifest.json (v3)
- [ ] Build popup UI (login + chat)
- [ ] Implement extension authentication
- [ ] Create content script (optional floating button)
- [ ] Connect to chat API
- [ ] Add Chrome storage for sessions
- [ ] Build extension locally
- [ ] Test in Chrome

#### Deliverables
- ✅ Working Chrome extension
- ✅ Users can login
- ✅ Chat works on any website
- ✅ Ready for Chrome Web Store

---

### Phase 3: Widget Customization (2-3 hours)

#### Tasks
- [ ] Add widget settings to dashboard
- [ ] Implement customization:
  - Primary color
  - Position (bottom-right/left)
  - Welcome message
  - Avatar/logo
- [ ] Create widget preview in dashboard
- [ ] Generate custom embed code
- [ ] Test customizations

#### Deliverables
- ✅ Tenants can customize widget
- ✅ Preview shows changes live
- ✅ Embed code updates automatically

---

## 🚀 Weekend 3+: Advanced Features

### Analytics Dashboard
- Total conversations
- Most asked questions
- User satisfaction ratings
- Response success rate
- Usage trends

### Advanced RAG
- Multi-document search strategies
- Hybrid search (keyword + semantic)
- Re-ranking algorithms
- Query understanding improvements

### Integrations
- Slack bot
- Discord bot
- WhatsApp integration
- Email support

### Enterprise Features
- Team collaboration
- Role-based access
- Custom domains
- White-labeling
- API access
- Webhooks

---

## 📊 Timeline Summary

| Weekend | Focus | Duration | Deliverable |
|---------|-------|----------|-------------|
| **Weekend 1** | Dashboard MVP | 25-30 hrs | Working tenant portal with RAG |
| **Weekend 2** | Widget + Extension | 15-18 hrs | Embeddable chat solutions |
| **Weekend 3** | Analytics + Polish | 12-15 hrs | Production-ready platform |
| **Weekend 4+** | Advanced Features | Ongoing | Enterprise features |

---

## 🎯 Development Principles

### For Easy Integration

1. **API-First Design**
   - All business logic in API routes
   - Widget/Extension just consume APIs
   - Single source of truth

2. **Tenant Isolation**
   - Every query filtered by `tenant_id`
   - API key authentication for widget
   - JWT session for dashboard

3. **Modular Architecture**
   - Shared utilities in `/lib`
   - Reusable components
   - Type-safe interfaces

4. **Configuration-Driven**
   - Widget settings stored in DB
   - Easy to add new customization options
   - Future-proof design

---

## 💡 Key Design Decisions

### Why Next.js API Routes?
- Single deployment
- No CORS for dashboard
- Easy to add CORS for widget
- TypeScript everywhere
- Fast development

### Why pgvector over ChromaDB?
- Production-ready from day 1
- All data in one database
- Better multi-tenant support
- Easy hosting options
- SQL familiarity

### Why OpenAI over Local Models?
- Faster development
- Better quality for MVP
- Less infrastructure
- Can switch later if needed

### Why Vanilla JS Widget?
- Works on any site
- No framework conflicts
- Smaller bundle size
- Better compatibility

---

## 🔐 Security Considerations

### Dashboard
- [x] Password hashing with bcrypt
- [x] JWT tokens with expiration
- [x] HTTP-only cookies (optional)
- [x] Input validation on all endpoints
- [x] SQL injection prevention (parameterized queries)
- [x] Rate limiting (implement in Phase 2)

### Widget
- [x] API key authentication
- [x] CORS whitelist (optional)
- [x] Rate limiting per tenant
- [x] XSS prevention
- [x] CSP headers

### Data Privacy
- [x] Tenant data isolation
- [x] Soft delete for GDPR
- [x] Encrypted sensitive data
- [x] Audit logs (future)

---

## 🧪 Testing Strategy

### Weekend 1 (Manual Testing)
- Register → Login → Upload → Test Chat
- Edge cases: large files, invalid formats
- Multi-tenant isolation testing
- Performance testing with many docs

### Weekend 2 (Widget Testing)
- Test on WordPress site
- Test on static HTML site
- Test on React app
- Cross-browser testing

### Weekend 3+ (Automated Testing)
- Unit tests for RAG logic
- Integration tests for API
- E2E tests with Playwright
- Load testing

---

## 📈 Performance Targets

| Metric | Target | Notes |
|--------|--------|-------|
| **Page Load** | < 2s | Dashboard first load |
| **Chat Response** | < 3s | Average response time |
| **File Upload** | < 30s | For 5MB file processing |
| **Embedding Gen** | < 1min | For 10-page document |
| **Vector Search** | < 500ms | With proper indexing |

---

## 🎓 Learning Resources

### Technologies to Learn
- Next.js 14 App Router
- PostgreSQL + pgvector
- OpenAI API
- RAG fundamentals
- Vector embeddings

### Useful Links
- [pgvector Documentation](https://github.com/pgvector/pgvector)
- [OpenAI Embeddings Guide](https://platform.openai.com/docs/guides/embeddings)
- [LangChain RAG Tutorial](https://js.langchain.com/docs/use_cases/question_answering/)
- [Next.js Documentation](https://nextjs.org/docs)

---

## ✅ Pre-Development Checklist

Before starting Weekend 1:

- [ ] OpenAI API key obtained
- [ ] Docker installed
- [ ] Node.js 18+ installed
- [ ] Code editor setup (VS Code recommended)
- [ ] Git repository initialized
- [ ] All documentation read
- [ ] Time allocated (3 days minimum)

---

**Ready to build! 🚀**

_Last updated: Oct 25, 2024_
