# Development Setup Guide

## 🎯 Prerequisites

Before starting, ensure you have:

- **Node.js** 18+ installed ([Download](https://nodejs.org/))
- **Docker Desktop** installed ([Download](https://www.docker.com/products/docker-desktop))
- **Git** installed
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))
- **Code Editor** (VS Code recommended)

---

## 🚀 Quick Start (5 Minutes)

```bash
# 1. Clone repository
git clone <your-repo-url>
cd tenant-chat-ai

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp .env.example .env.local
# Edit .env.local with your OpenAI API key

# 4. Start PostgreSQL
docker-compose up -d

# 5. Run database migrations
npm run db:migrate

# 6. Start development server
npm run dev

# Open http://localhost:3000
```

---

## 📋 Detailed Setup Steps

### Step 1: Clone Repository

```bash
git clone <your-repo-url>
cd tenant-chat-ai
```

Or start fresh:

```bash
mkdir tenant-chat-ai
cd tenant-chat-ai
git init
```

---

### Step 2: Initialize Next.js Project

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir

# Options:
# ✔ TypeScript: Yes
# ✔ ESLint: Yes
# ✔ Tailwind CSS: Yes
# ✔ App Router: Yes
# ✔ Import alias: Yes (@/*)
```

---

### Step 3: Install Dependencies

#### Core Dependencies

```bash
npm install pg pgvector openai
```

#### Authentication

```bash
npm install bcryptjs jsonwebtoken
npm install -D @types/bcryptjs @types/jsonwebtoken
```

#### File Processing

```bash
npm install pdf-parse mammoth
npm install -D @types/pdf-parse
```

#### UI Components (shadcn/ui)

```bash
npx shadcn-ui@latest init

# Install commonly used components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add badge
```

#### Additional UI

```bash
npm install react-dropzone lucide-react
```

#### Utilities

```bash
npm install zod class-variance-authority clsx tailwind-merge
```

#### Complete package.json

```json
{
  "name": "tenant-chat-ai",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:migrate": "node scripts/migrate.js",
    "db:seed": "node scripts/seed.js"
  },
  "dependencies": {
    "next": "14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "pg": "^8.11.3",
    "pgvector": "^0.1.8",
    "openai": "^4.28.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "pdf-parse": "^1.1.1",
    "mammoth": "^1.6.0",
    "react-dropzone": "^14.2.3",
    "lucide-react": "^0.344.0",
    "zod": "^3.22.4",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.1"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/pdf-parse": "^1.1.4",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "14.2.0"
  }
}
```

---

### Step 4: Setup Environment Variables

Create `.env.local`:

```bash
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tenantchat

# OpenAI
OPENAI_API_KEY=sk-your-key-here

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# App URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WIDGET_URL=http://localhost:3000/widget.js

# Environment
NODE_ENV=development
```

Create `.env.example` (for version control):

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# OpenAI
OPENAI_API_KEY=sk-...

# Authentication
JWT_SECRET=generate-a-random-secret

# App URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WIDGET_URL=http://localhost:3000/widget.js

# Environment
NODE_ENV=development
```

**Generate JWT Secret:**

```bash
# On Linux/Mac
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

### Step 5: Setup PostgreSQL with Docker

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: ankane/pgvector:latest
    container_name: tenantchat_db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: tenantchat
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

**Start PostgreSQL:**

```bash
# Start in background
docker-compose up -d

# Check logs
docker-compose logs -f postgres

# Stop
docker-compose down

# Stop and remove data
docker-compose down -v
```

**Verify Connection:**

```bash
# Connect to PostgreSQL
docker exec -it tenantchat_db psql -U postgres -d tenantchat

# In psql:
\l          # List databases
\dt         # List tables
\q          # Quit
```

---

### Step 6: Create Database Schema

Create `scripts/migrate.js`:

```javascript
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔄 Running database migrations...');

    // Read schema file
    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema
    await pool.query(schema);

    console.log('✅ Migrations completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
```

Create `schema.sql`:

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  api_key VARCHAR(255) UNIQUE NOT NULL,
  company_name VARCHAR(255),
  chatbot_name VARCHAR(100) DEFAULT 'AI Assistant',
  address TEXT,
  phone VARCHAR(50),
  website VARCHAR(255),
  description TEXT,
  widget_settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'processing',
  error_message TEXT,
  content TEXT,
  chunk_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Embeddings table
CREATE TABLE IF NOT EXISTS embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  session_id VARCHAR(255),
  user_identifier VARCHAR(255),
  source VARCHAR(50) DEFAULT 'dashboard',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  sources JSONB,
  token_count INTEGER,
  response_time_ms INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tenants_email ON tenants(email);
CREATE INDEX IF NOT EXISTS idx_tenants_api_key ON tenants(api_key);
CREATE INDEX IF NOT EXISTS idx_documents_tenant ON documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_embeddings_tenant ON embeddings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_embeddings_document ON embeddings(document_id);
CREATE INDEX IF NOT EXISTS idx_conversations_tenant ON conversations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

-- Vector index (critical for performance)
CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);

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
```

**Run Migration:**

```bash
npm run db:migrate
```

---

### Step 7: Create Seed Data (Optional)

Create `scripts/seed.js`:

```javascript
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🌱 Seeding database...');

    // Create test tenant
    const passwordHash = await bcrypt.hash('password123', 10);
    const apiKey = 'tk_' + crypto.randomBytes(32).toString('hex');

    const result = await pool.query(`
      INSERT INTO tenants (name, email, password_hash, api_key, company_name, chatbot_name)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, email, api_key
    `, ['Test User', 'test@example.com', passwordHash, apiKey, 'Test Company', 'Test Bot']);

    console.log('✅ Test tenant created:');
    console.log('   Email:', result.rows[0].email);
    console.log('   Password: password123');
    console.log('   API Key:', result.rows[0].api_key);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await pool.end();
  }
}

seed();
```

**Run Seed:**

```bash
npm run db:seed
```

---

### Step 8: Project Structure

Create the following directories:

```bash
mkdir -p src/app/\(auth\)/login
mkdir -p src/app/\(auth\)/register
mkdir -p src/app/dashboard
mkdir -p src/app/api/auth
mkdir -p src/app/api/chat
mkdir -p src/app/api/documents
mkdir -p src/app/api/tenant
mkdir -p src/components/dashboard
mkdir -p src/components/auth
mkdir -p src/components/ui
mkdir -p src/lib
mkdir -p src/types
mkdir -p docs
mkdir -p scripts
```

---

### Step 9: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔧 Configuration Files

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### .gitignore

```
# Dependencies
node_modules/
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local
.env

# Vercel
.vercel

# TypeScript
*.tsbuildinfo
next-env.d.ts

# Database
postgres_data/
*.sql.gz
backups/
```

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Docker Connection Issues

```bash
# Restart Docker Desktop
# Then:
docker-compose down
docker-compose up -d

# Check logs
docker-compose logs postgres
```

### Database Connection Failed

```bash
# Verify PostgreSQL is running
docker ps

# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL
```

### Migration Errors

```bash
# Reset database
docker-compose down -v
docker-compose up -d

# Wait for database to be ready
sleep 5

# Run migration again
npm run db:migrate
```

### OpenAI API Errors

```bash
# Verify API key
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"

# Check balance: https://platform.openai.com/account/usage
```

---

## ✅ Verification Checklist

- [ ] Node.js 18+ installed
- [ ] Docker running
- [ ] PostgreSQL container running
- [ ] Database schema created
- [ ] `.env.local` configured
- [ ] OpenAI API key valid
- [ ] Dev server starts successfully
- [ ] Can access http://localhost:3000
- [ ] No console errors

---

## 🚀 Next Steps

After setup is complete:

1. Read [PROJECT_PLAN.md](./PROJECT_PLAN.md) for implementation phases
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
3. Check [DATABASE.md](./DATABASE.md) for schema details
4. Start with Phase 1: Authentication

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [pgvector GitHub](https://github.com/pgvector/pgvector)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [shadcn/ui Components](https://ui.shadcn.com/)

---

**Setup complete! Ready to build! 🚀**

_Last updated: Oct 25, 2024_
