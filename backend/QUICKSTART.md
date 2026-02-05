# CloudShop Backend - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites

- Node.js 18+ installed
- Moto server running (`moto_server -p 5000`)
- Neon Postgres database (or local PostgreSQL)

---

## Step 1: Install Dependencies

```bash
cd backend
npm install
```

---

## Step 2: Configure Environment

```bash
# Copy example file
cp .env.example .env

# Edit .env with your database credentials
nano .env
```

**Required in .env:**
```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
```

---

## Step 3: Initialize Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to database
npm run prisma:push
```

---

## Step 4: Initialize Secrets

```bash
# Make sure Moto is running first!
npm run init-secrets
```

**Expected output:**
```
🔐 Initializing local secrets in Moto...
✅ Created secret: cloudshop/app/jwt_secret
✅ Created secret: cloudshop/app/encryption_key
✅ All secrets initialized successfully!
```

---

## Step 5: Start Development Server

```bash
npm run dev
```

**Expected output:**
```
🚀 Starting CloudShop Backend...
[1/3] Initializing secrets...
✅ [Secrets] Successfully loaded: cloudshop/app/jwt_secret
[2/3] Connecting to database...
✅ [Database] Connected to Neon Postgres successfully
[3/3] Initializing authentication...
✅ [Auth] JWT secret loaded successfully

============================================================
🎉 CloudShop Backend is running!
============================================================
📍 Server: http://localhost:3000
🏥 Health: http://localhost:3000/health
🔐 Auth:   http://localhost:3000/api/auth
============================================================
```

---

## 🧪 Test the API

### Health Check

```bash
curl http://localhost:3000/health
```

### Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securePassword123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid-here",
    "email": "test@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securePassword123"
  }'
```

### Get Current User (Protected Route)

```bash
# Replace YOUR_TOKEN with the token from login/register
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🐛 Troubleshooting

### Error: "Environment variable not found: DATABASE_URL"

**Solution:** Create `.env` file with your database URL

```bash
cp .env.example .env
# Edit .env and add your DATABASE_URL
```

### Error: "Failed to load secret"

**Solution:** Make sure Moto is running and secrets are initialized

```bash
# Start Moto
moto_server -p 5000

# Initialize secrets
npm run init-secrets
```

### Error: "Cannot find module '@prisma/client'"

**Solution:** Generate Prisma Client

```bash
npm run prisma:generate
```

### Error: "P1001: Can't reach database server"

**Solution:** Check your DATABASE_URL in `.env`

```bash
# Test connection
psql "postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
```

---

## 📚 Next Steps

- Read [SECRETS_MANAGEMENT.md](docs/SECRETS_MANAGEMENT.md) for secrets handling
- Check [README.md](README.md) for full documentation
- Review [SECURITY_LITMUS_TESTS.md](../SECURITY_LITMUS_TESTS.md) for security guidelines

---

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change all default secrets
- [ ] Use real AWS Secrets Manager (not Moto)
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Review all environment variables
- [ ] Enable audit logging
- [ ] Set up monitoring

---

## 💡 Development Tips

### Watch Mode

```bash
npm run dev  # Auto-reloads on file changes
```

### View Database

```bash
npm run prisma:studio  # Opens GUI at http://localhost:5555
```

### Check Logs

All requests are logged in development mode with full body content (sensitive fields masked).

### Reset Database

```bash
npm run prisma:migrate reset  # ⚠️ Deletes all data!
```

---

## 🎯 Available Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | No | Health check |
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Yes | Get current user |

---

## 🚀 Ready to Build!

Your backend is now running and ready for development. Start building features! 🎉