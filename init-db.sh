#!/bin/bash
set -e

echo "🔧 Initializing GroundedAI database..."

# Create database if it doesn't exist
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    SELECT 'CREATE DATABASE groundedai'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'groundedai')\gexec
EOSQL

echo "✅ Database 'groundedai' ready"

# Connect to groundedai and enable pgvector
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname groundedai <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS vector;
EOSQL

echo "✅ pgvector extension enabled"
echo "🚀 GroundedAI database initialization complete!"
