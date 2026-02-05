#!/bin/bash

# CloudShop Backend - Environment Setup Script
# This script creates the .env file with your Neon database connection

echo "🔧 Creating backend/.env file..."

cat > .env << 'EOF'
# CloudShop Backend - Environment Variables
# ⚠️ WICHTIG: Diese Datei enthält sensible Daten und ist in .gitignore!

# Database (Neon Postgres)
DATABASE_URL="postgresql://neondb_owner:npg_xAKJ8Lj4CsQf@ep-damp-glitter-agd8i2g1-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# AWS (Moto Local Mock)
AWS_ENDPOINT_URL=http://127.0.0.1:5000
AWS_ACCESS_KEY_ID=testing
AWS_SECRET_ACCESS_KEY=testing
AWS_REGION=us-east-1
AWS_BUCKET_NAME=cloudshop-products

# Azure (Azurite Local Mock)
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://127.0.0.1:10000/devstoreaccount1;

# Redis (Local)
REDIS_URL=redis://localhost:6379

# Application
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3001
EOF

echo "✅ .env file created successfully!"
echo ""
echo "Next steps:"
echo "1. npm run init-secrets"
echo "2. npx prisma migrate dev"
echo "3. npm run seed"
echo "4. npm run dev"

# Made with Bob
