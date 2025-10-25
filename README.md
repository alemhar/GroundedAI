# GroundedAI

**AI that stays grounded in your truth**

> Multi-tenant chatbot platform with zero hallucination. Every answer sourced from your documents. When it doesn't know, it says so.

## 🎯 What Makes GroundedAI Different

**Zero Hallucination Guarantee**: GroundedAI only answers questions using your uploaded documents. It cites every source. When information isn't available, it admits it rather than making things up.

**Built with RAG (Retrieval Augmented Generation)**: Every question searches your knowledge base first, then generates answers grounded in your actual documents.

### Three Distribution Channels

1. **Tenant Dashboard** (Weekend 1 MVP) - Complete control center for managing knowledge base
2. **Embeddable Widget** (Weekend 2) - JavaScript widget for any website
3. **Chrome Extension** (Weekend 2) - Browser extension for users without website access

---

## 🚀 Quick Start

See [SETUP.md](./docs/SETUP.md) for detailed setup instructions.

```bash
# Clone and install
git clone <repo-url>
cd groundedai
npm install

# Setup database
docker-compose up -d
npm run db:migrate

# Start development
npm run dev
```

Visit `http://localhost:3000`

---

## 📚 Documentation

### Core Documentation
- [**PROJECT_PLAN.md**](./docs/PROJECT_PLAN.md) - Complete implementation plan with all phases
- [**WEEKEND_BUILD_GUIDE.md**](./docs/WEEKEND_BUILD_GUIDE.md) - Hour-by-hour execution guide
- [**SETUP.md**](./docs/SETUP.md) - Development environment setup

### Technical Documentation
- [**ARCHITECTURE.md**](./docs/ARCHITECTURE.md) - System architecture and design patterns
- [**DATABASE.md**](./docs/DATABASE.md) - Database schema and SQL queries
- [**API.md**](./docs/API.md) - REST API endpoints reference
- [**TECH_STACK.md**](./docs/TECH_STACK.md) - Technology decisions and rationale

### Key Patterns & Features
- [**LLM_ADAPTER_PATTERN.md**](./docs/LLM_ADAPTER_PATTERN.md) - ⭐ LLM provider abstraction layer
- [**IMPLEMENTATION_NOTES.md**](./docs/IMPLEMENTATION_NOTES.md) - Important decisions and patterns

### Planning
- [**ROADMAP.md**](./docs/ROADMAP.md) - Product roadmap and future features

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), React, TypeScript |
| **Styling** | TailwindCSS, shadcn/ui |
| **Backend** | Next.js API Routes |
| **Database** | PostgreSQL + pgvector |
| **AI/ML** | OpenAI (GPT-4o-mini, text-embedding-3-small) |
| **Auth** | JWT + bcrypt |
| **File Processing** | pdf-parse, mammoth |
| **Hosting** | Vercel + Vercel Postgres |

---

## 📦 Project Structure

```
tenant-chat-ai/
├── docs/                    # Documentation
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (auth)/        # Auth pages
│   │   ├── dashboard/     # Tenant dashboard
│   │   └── api/           # API routes
│   ├── components/        # React components
│   ├── lib/               # Utilities & configs
│   └── types/             # TypeScript types
├── widget/                # Embeddable widget (Phase 2)
├── extension/             # Chrome extension (Phase 2)
└── public/               # Static assets
```

---

## 🎯 Weekend 1 MVP Features

### Core Dashboard Features
- ✅ Tenant authentication (register/login)
- ✅ Company information management
- ✅ Drag & drop file upload (PDF, DOCX, TXT, MD)
- ✅ Document list with status tracking
- ✅ Real-time chat testing interface
- ✅ RAG (Retrieval Augmented Generation) implementation
- ✅ Source citations in responses

### Technical Features
- ✅ PostgreSQL + pgvector setup
- ✅ **LLM provider abstraction layer** (⭐ switch between OpenAI, Anthropic, local models)
- ✅ OpenAI embeddings generation (default)
- ✅ Vector similarity search
- ✅ Multi-tenant data isolation
- ✅ JWT-based authentication

---

## 🔮 Future Phases

### Weekend 2: Widget & Extension
- Embeddable JavaScript widget
- Chrome extension
- Widget customization
- Analytics dashboard

### Weekend 3+: Advanced Features
- Multi-language support
- Voice input/output
- Advanced analytics
- Team collaboration
- API access
- Webhook integrations

See [ROADMAP.md](./docs/ROADMAP.md) for complete feature timeline.

---

## 🏃 Development Workflow

```bash
# Run database
docker-compose up -d

# Run migrations
npm run db:migrate

# Start dev server
npm run dev

# Run tests (coming soon)
npm test

# Build for production
npm run build
```

---

## 📝 Environment Variables

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/tenantchat
OPENAI_API_KEY=sk-...
JWT_SECRET=your-secret-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

See [SETUP.md](./docs/SETUP.md) for complete configuration.

---

## 🤝 Contributing

This is a personal weekend project. Documentation is provided for learning purposes.

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🎯 Success Metrics

**Weekend 1 Goals:**
- [ ] Tenant can register and login
- [ ] Upload at least 3 different file types
- [ ] Chat interface returns relevant answers
- [ ] Zero hallucination (grounded in docs only)
- [ ] Deployed to production

---

**Built with ❤️ as a weekend challenge project**
