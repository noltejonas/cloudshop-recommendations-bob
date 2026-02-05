#!/bin/bash

# CloudShop Backend - Local PostgreSQL Setup Script
# This script creates the .env file with local PostgreSQL connection

echo "🔧 Creating backend/.env file for LOCAL PostgreSQL..."

# Get current user
PGUSER=$(whoami)

cat > .env << EOF
# CloudShop Backend - Environment Variables (LOCAL SETUP)
# ⚠️ WICHTIG: Diese Datei enthält sensible Daten und ist in .gitignore!

# Database (Local PostgreSQL)
DATABASE_URL="postgresql://${PGUSER}@localhost:5432/cloudshop"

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

echo "✅ .env file created successfully with LOCAL PostgreSQL!"
echo ""
echo "Database: cloudshop"
echo "User: ${PGUSER}"
echo "Host: localhost:5432"
echo ""
echo "Next steps:"
echo "1. npx prisma migrate dev"
echo "2. npm run seed"
echo "3. npm run dev"

# Made with Bob
