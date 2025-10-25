# 🚀 Quick Start Guide - TenantChat AI

## What You Built

A **production-ready AI chatbot platform** with Retrieval Augmented Generation (RAG).

## Features

✅ **Authentication** - Secure JWT-based login  
✅ **File Upload** - Support for PDF, DOCX, TXT, MD  
✅ **Smart Processing** - Automatic text extraction and chunking  
✅ **Vector Embeddings** - Powered by OpenAI  
✅ **RAG Chat** - Zero hallucination, source citations  
✅ **Multi-tenant** - Isolated data per tenant  
✅ **Beautiful UI** - Modern, responsive dashboard  

---

## Quick Setup (5 Minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Start PostgreSQL with pgvector
docker-compose up -d

# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed
```

### 3. Configure Environment
Edit `.env` file:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/tenantchat
OPENAI_API_KEY=sk-your-actual-openai-key-here
JWT_SECRET=your-secret-key-at-least-32-characters-long
```

### 4. Start Development Server
```bash
npm run dev
```

Visit: **http://localhost:3000**

---

## Test Login Credentials

```
Email: test@example.com
Password: password123
```

---

## Usage Flow

### 1️⃣ Login
- Go to `/login`
- Enter test credentials
- Redirected to dashboard

### 2️⃣ Upload Documents
- Drag & drop files onto upload area
- Supported: PDF, DOCX, TXT, MD (max 10MB)
- Watch processing status change to "completed"

### 3️⃣ Chat with Your Documents
- Type questions in chat interface
- Get AI-powered answers with source citations
- View relevant document chunks

### 4️⃣ Manage Company Info
- Edit company name, chatbot name
- Update description, website, phone
- Changes reflected immediately

---

## Example Test Questions

After uploading `test-data/sample-document.txt`:

1. **"What is TenantChat AI?"**  
   → Get description with sources

2. **"What are the key features?"**  
   → List of features cited from document

3. **"How does the RAG system work?"**  
   → Step-by-step explanation

4. **"What file types are supported?"**  
   → PDF, DOCX, TXT, MD with sources

5. **"What's the contact email?"**  
   → support@tenantchat.ai

---

## Tech Stack

**Frontend**
- Next.js 14 (App Router)
- React 18
- TypeScript
- TailwindCSS

**Backend**
- Next.js API Routes
- PostgreSQL + pgvector
- Node.js

**AI/ML**
- OpenAI GPT-4o-mini
- OpenAI text-embedding-3-small
- RAG (Retrieval Augmented Generation)

**Authentication**
- JWT tokens
- bcryptjs password hashing

**File Processing**
- pdf-parse (PDF)
- mammoth (DOCX)
- Native (TXT, MD)

---

## Architecture Highlights

### LLM Provider Abstraction
```typescript
// Easily switch between OpenAI, Anthropic, or local models
const llmProvider = LLMProviderFactory.createFromEnv();
const response = await llmProvider.generateChatCompletion(messages);
```

### RAG Pipeline
1. **Upload** → Text Extraction
2. **Chunking** → Smart paragraph-aware splitting
3. **Embedding** → Vector generation (OpenAI)
4. **Storage** → pgvector database
5. **Query** → Similarity search (cosine distance)
6. **Context** → Build from top-K chunks
7. **Generate** → LLM response with sources

### Multi-tenant Design
- Isolated data per tenant
- Row-level security
- Tenant-specific API keys
- Per-tenant embeddings

---

## Key Files

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # Login, register, me
│   │   ├── chat/          # RAG chat endpoint
│   │   ├── documents/     # Upload, list, delete
│   │   └── tenant/        # Profile management
│   ├── dashboard/         # Main dashboard
│   └── (auth)/            # Login/register pages
├── components/
│   └── dashboard/         # Dashboard sections
├── lib/
│   ├── llm/               # LLM provider abstraction
│   ├── db.ts              # Database client
│   ├── auth.ts            # JWT utilities
│   ├── fileProcessor.ts   # Text extraction
│   ├── textChunker.ts     # Chunking logic
│   ├── embeddingService.ts # Vector operations
│   └── ragService.ts      # RAG pipeline
└── types/                 # TypeScript types
```

---

## Common Commands

```bash
# Development
npm run dev

# Database
npm run db:migrate      # Run migrations
npm run db:seed         # Seed test data
npm run db:reset        # Reset database

# Docker
docker-compose up -d    # Start database
docker-compose down     # Stop database
docker-compose logs     # View logs
```

---

## Troubleshooting

### "Database does not exist"
```bash
docker-compose down -v
docker-compose up -d
npm run db:migrate
```

### "OpenAI API Error"
- Check your API key in `.env`
- Ensure you have credits in your OpenAI account
- Restart dev server after adding key

### "Port 5432 already in use"
- Change to port 5433 in `docker-compose.yml`
- Update `DATABASE_URL` in `.env`

### File upload not working
- Check server console for errors
- Verify OpenAI API key is set
- Ensure database is running

---

## What's Next?

### Phase 6: Registration
- Build signup flow
- Email verification

### Phase 7: Advanced Features
- Streaming responses
- Conversation history view
- Analytics dashboard

### Phase 8: Production
- Deploy to Vercel/Railway
- Environment configuration
- Monitoring setup

---

## Resources

- **Documentation**: `docs/` folder
- **Build Status**: `BUILD_STATUS.md`
- **Test Data**: `test-data/sample-document.txt`
- **Project Plan**: `docs/PROJECT_PLAN.md`

---

## Support

Questions or issues? Check:
1. `BUILD_STATUS.md` for detailed progress
2. Server console logs for errors
3. Database connection status
4. OpenAI API key validity

---

## 🎉 You're Ready!

Your AI chatbot platform is fully functional. Upload documents and start chatting!

**Happy Building! 🚀**
