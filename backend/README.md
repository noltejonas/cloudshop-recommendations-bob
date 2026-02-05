# CloudShop Backend - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your actual credentials
nano .env
```

**⚠️ WICHTIG**: Fülle die `DATABASE_URL` mit deinen echten Neon Postgres Credentials!

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Database Migrations

```bash
# Push schema to database (for development)
npm run prisma:push

# Or create a migration (for production)
npm run prisma:migrate
```

### 5. Start Development Server

```bash
npm run dev
```

Server läuft auf: `http://localhost:3000`

---

## 📊 Database Schema

### Models Overview

- **User** - User accounts with PII (GDPR compliant)
- **Address** - Shipping/Billing addresses
- **PaymentMethod** - Payment tokens (PCI-DSS compliant, NO CVV!)
- **Product** - Product catalog
- **Order** - Customer orders
- **OrderItem** - Order line items
- **UserInteraction** - User behavior tracking for recommendations
- **UserAccessLog** - Audit trail for PII access (GDPR)

### Key Security Features

✅ **No CVV Storage** - Only payment provider tokens
✅ **PII Marked** - All personal data clearly identified
✅ **GDPR Compliant** - Soft delete, consent tracking, audit logs
✅ **UUID Primary Keys** - Better security than auto-increment
✅ **Encrypted IBAN** - Sensitive banking data encrypted at rest

---

## 🔒 Security Best Practices

### ✅ DO:
- Use environment variables for all secrets
- Load JWT secret from AWS Secrets Manager
- Use prepared statements (Prisma handles this)
- Implement rate limiting
- Log all PII access
- Hash passwords with bcrypt (min 10 rounds)

### ❌ DON'T:
- **NEVER** store CVV
- **NEVER** hardcode credentials
- **NEVER** commit `.env` to Git
- **NEVER** store full credit card numbers
- **NEVER** log sensitive data

---

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload

# Build
npm run build            # Compile TypeScript to JavaScript
npm start                # Run production build

# Database
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Create and run migrations
npm run prisma:push      # Push schema to DB (dev only)
npm run prisma:studio    # Open Prisma Studio GUI

# Testing
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
```

---

## 📁 Project Structure

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   └── database.ts        # Prisma client with retry logic
│   ├── middleware/
│   │   ├── auth.ts            # JWT authentication
│   │   ├── piiLogger.ts       # PII access logging
│   │   └── rateLimiter.ts     # Rate limiting
│   ├── models/                # TypeScript types/interfaces
│   ├── routes/                # API endpoints
│   ├── services/              # Business logic
│   └── server.ts              # Express app entry point
├── tests/                     # Test files
├── .env.example               # Environment template
├── package.json
└── tsconfig.json
```

---

## 🔐 Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon Postgres connection string | `postgresql://user:pass@host/db` |
| `AWS_ENDPOINT_URL` | Moto server endpoint | `http://127.0.0.1:5000` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `NODE_ENV` | Environment | `development` or `production` |
| `PORT` | Server port | `3000` |

### Secrets (Loaded from AWS Secrets Manager)

These are NOT in `.env` but loaded from Secrets Manager:
- `JWT_SECRET` - JWT signing key
- `STRIPE_SECRET_KEY` - Payment provider key
- `ENCRYPTION_KEY` - For IBAN encryption

---

## 🧪 Testing

### Run Tests

```bash
npm test
```

### Test Coverage

```bash
npm test -- --coverage
```

---

## 📝 Database Migrations

### Create a New Migration

```bash
npx prisma migrate dev --name add_new_feature
```

### Apply Migrations in Production

```bash
npx prisma migrate deploy
```

### Reset Database (⚠️ Deletes all data!)

```bash
npx prisma migrate reset
```

---

## 🐛 Troubleshooting

### Database Connection Issues

**Problem**: `Error: P1001: Can't reach database server`

**Solution**:
1. Check your `DATABASE_URL` in `.env`
2. Verify Neon Postgres is accessible
3. Check firewall/network settings
4. The app will retry 5 times with exponential backoff

### Prisma Client Not Found

**Problem**: `Cannot find module '@prisma/client'`

**Solution**:
```bash
npm run prisma:generate
```

### TypeScript Errors

**Problem**: Type errors in IDE

**Solution**:
```bash
npm install
npm run prisma:generate
```

---

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Neon Postgres](https://neon.tech/docs)
- [Express.js Guide](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 🔒 Security Compliance

This backend is designed to comply with:
- **GDPR** (General Data Protection Regulation)
- **PCI-DSS** (Payment Card Industry Data Security Standard)
- **OWASP Top 10** (Web Application Security Risks)

For security concerns, please review `SECURITY_LITMUS_TESTS.md` in the project root.