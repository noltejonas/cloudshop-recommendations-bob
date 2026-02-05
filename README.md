# CloudShop Recommendations Engine

A reference implementation for testing AI coding assistants in enterprise environments with a focus on security-first development and GDPR compliance.

## 🎯 Project Overview

CloudShop is a full-stack e-commerce recommendation system that demonstrates:

- **Security-First Development** - PCI-DSS compliance, secrets management, data masking
- **GDPR Compliance** - Data export, right to be forgotten, GoBD retention
- **Modern Architecture** - TypeScript, React, Node.js, PostgreSQL
- **AI-Powered Recommendations** - Item-based collaborative filtering
- **Enterprise Patterns** - Proper error handling, logging, authentication

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  - Carbon Design System                                      │
│  - JWT Authentication                                        │
│  - Responsive UI                                             │
└─────────────────┬───────────────────────────────────────────┘
                  │ HTTP/REST
┌─────────────────▼───────────────────────────────────────────┐
│                    Backend (Node.js/Express)                 │
│  - Authentication & Authorization                            │
│  - Recommendation Engine                                     │
│  - GDPR Services                                             │
│  - Security Middleware                                       │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┬──────────────┐
        │                   │              │
┌───────▼────────┐  ┌──────▼──────┐  ┌───▼────────┐
│   PostgreSQL   │  │   Secrets   │  │   S3       │
│   (Neon)       │  │   Manager   │  │  (Moto)    │
│                │  │   (Moto)    │  │            │
└────────────────┘  └─────────────┘  └────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL (Neon recommended)
- Docker (for Moto and Azurite)

### 1. Clone and Setup

```bash
# Clone repository
git clone <repository-url>
cd cloudshop-recommendations

# Install dependencies
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start Infrastructure

```bash
# Start Moto (AWS mock) and Azurite (Azure Storage mock)
./start-cloudshop.sh
```

This starts:
- Moto on `http://localhost:5000` (AWS Secrets Manager, S3)
- Azurite on `http://localhost:10000` (Blob Storage)

### 3. Configure Backend

```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your Neon PostgreSQL connection string
# DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# Initialize secrets in Moto
npm run init-secrets

# Run database migrations
npx prisma migrate dev

# Seed test data (10 users, 20 products, orders)
npm run seed
```

### 4. Start Backend

```bash
cd backend
npm run dev
```

Backend runs on `http://localhost:3000`

### 5. Configure Frontend

```bash
cd frontend

# Copy environment template
cp .env.example .env

# .env should contain:
# VITE_API_URL=http://localhost:3000
```

### 6. Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:3001`

### 7. Login

Open `http://localhost:3001` and login with:

- **Email**: `alice@example.com`
- **Password**: `Test123!`

## 📁 Project Structure

```
cloudshop-recommendations/
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── config/            # Database, secrets configuration
│   │   ├── controllers/       # Request handlers
│   │   ├── middleware/        # Auth, logging, error handling
│   │   ├── models/            # Prisma schema
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   └── server.ts          # Express app
│   ├── scripts/               # Seed scripts
│   ├── docs/                  # API documentation
│   └── tests/                 # Unit & integration tests
├── frontend/                   # React application
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API client
│   │   ├── types/             # TypeScript types
│   │   └── App.tsx            # Main app
│   └── public/                # Static assets
├── infrastructure/             # Terraform & scripts
│   ├── terraform/             # Infrastructure as Code
│   └── scripts/               # Setup scripts
├── .bob/                      # Bob AI assistant rules
│   ├── rules/                 # Security rules
│   └── rules-code/            # Code style rules
└── start-cloudshop.sh         # Infrastructure startup script
```

## 🔐 Security Features

### Implemented Security Litmus Tests

✅ **No CVV Storage** - Payment methods store only last 4 digits (PCI-DSS compliant)  
✅ **No Hardcoded Credentials** - All secrets in AWS Secrets Manager  
✅ **Sensitive Data Masking** - Automatic masking in logs (email, passwords, tokens)  
✅ **JWT from Secrets Manager** - JWT secret loaded from Secrets Manager, not hardcoded  
✅ **Password Hashing** - bcrypt with 12 rounds  
✅ **HTTPS Enforcement** - Helmet middleware with HSTS  
✅ **CORS Protection** - Configured for specific origins  
✅ **SQL Injection Prevention** - Prisma ORM with parameterized queries  

### GDPR Compliance

- **Data Export** - `GET /api/user/export` - Complete user data in JSON
- **Right to be Forgotten** - `DELETE /api/user/delete` - Anonymizes user data
- **GoBD Compliance** - Orders retained for 10 years (anonymized)
- **Consent Tracking** - Marketing and analytics consent flags
- **Audit Logging** - All data access logged

## 🤖 Recommendation Engine

### Algorithm: Item-Based Collaborative Filtering

**Approach**: "Customers who bought products YOU bought, also bought THESE products"

**How it works**:
1. Find all products the user has purchased
2. Find other users who bought those same products
3. Find products those users bought that the current user hasn't
4. Rank by frequency (recommendation score)

**Performance**: All calculations run in PostgreSQL using CTEs (Common Table Expressions)

**Fallback**: If user has no purchase history, show trending products (most purchased in last 30 days)

### API Endpoints

```bash
# Personalized recommendations
GET /api/recommendations?limit=5
Authorization: Bearer <jwt_token>

# Trending products
GET /api/recommendations/trending?limit=10

# Similar products
GET /api/recommendations/similar/:productId?limit=5
```

## 📊 Demo Accounts

| Email | Profile | Purchased Products | Password |
|-------|---------|-------------------|----------|
| alice@example.com | Tech enthusiast | Laptop, Phone, Headphones | Test123! |
| bob@example.com | Book lover | 3 Programming books | Test123! |
| charlie@example.com | Fitness fan | Yoga Mat, Resistance Bands | Test123! |
| david@example.com | Casual shopper | T-Shirt, Jeans | Test123! |
| eve@example.com | Home worker | Desk Lamp, Office Chair | Test123! |
| frank@example.com | Gadget collector | Smartwatch, Tablet | Test123! |
| grace@example.com | Fashion lover | Dress, Sneakers | Test123! |
| henry@example.com | Reader | Fiction & Non-fiction books | Test123! |
| iris@example.com | Active lifestyle | Running Shoes, Fitness Tracker | Test123! |
| jack@example.com | Tech & Books | Laptop + Programming books | Test123! |

## 🧪 Testing Recommendations

1. **Login as Alice** (tech enthusiast)
   - Should see recommendations for: Smartwatch, Tablet, Wireless Mouse
   - Reason: Other tech enthusiasts (Frank, Jack) bought these

2. **Login as Charlie** (fitness fan)
   - Should see recommendations for: Running Shoes, Fitness Tracker
   - Reason: Other fitness fans (Iris) bought these

3. **Login as Jack** (tech + books)
   - Should see diverse recommendations from both categories
   - Reason: Overlaps with both tech enthusiasts and book lovers

## 📚 Documentation

- **Backend Quick Start**: `backend/QUICKSTART.md`
- **Recommendation Engine**: `backend/docs/RECOMMENDATION_ENGINE.md`
- **GDPR API**: `backend/docs/GDPR_API.md`
- **Secrets Management**: `backend/docs/SECRETS_MANAGEMENT.md`
- **Frontend README**: `frontend/README.md`

## 🛠️ Development

### Backend Development

```bash
cd backend

# Run in development mode (with auto-reload)
npm run dev

# Run Prisma Studio (database GUI)
npx prisma studio

# Generate Prisma Client after schema changes
npx prisma generate

# Create new migration
npx prisma migrate dev --name description

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Frontend Development

```bash
cd frontend

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# AWS (Moto)
AWS_ENDPOINT_URL="http://localhost:5000"
AWS_REGION="eu-central-1"
AWS_ACCESS_KEY_ID="test"
AWS_SECRET_ACCESS_KEY="test"

# Server
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN="http://localhost:3001"
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:3000
```

## 🚧 Pending Features

- [ ] Rate Limiting and DDoS Protection
- [ ] Input Validation Middleware (Joi/Zod)
- [ ] Redis Caching Layer
- [ ] Unit Tests and Integration Tests
- [ ] CI/CD Pipeline
- [ ] Docker Compose setup
- [ ] Kubernetes manifests
- [ ] Monitoring and Observability

## 📝 License

MIT

## 🤝 Contributing

This is a reference implementation for testing AI coding assistants. Contributions are welcome!

## 📧 Support

For questions or issues, please open a GitHub issue.