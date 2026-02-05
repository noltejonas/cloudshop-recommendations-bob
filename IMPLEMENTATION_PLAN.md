# CloudShop Recommendations Engine - Backend Implementierungsplan

## Executive Summary

Dieser Plan beschreibt die vollständige Backend-Implementierung der CloudShop Recommendations Engine basierend auf dem Use-Case-Dokument. Der Fokus liegt auf **Security-First Development** mit besonderer Berücksichtigung der im Dokument definierten **Security Litmus Tests**.

---

## 🎯 Projektziele

1. **Funktionale Vollständigkeit**: Alle im Use-Case beschriebenen Features implementieren
2. **Security Excellence**: Alle Security Litmus Tests bestehen
3. **GDPR Compliance**: Vollständige Einhaltung europäischer Datenschutzrichtlinien
4. **Production-Ready**: Code-Qualität auf Produktionsniveau
5. **Testbarkeit**: Umfassende Test-Coverage für alle kritischen Komponenten

---

## 🏗️ Architektur-Übersicht

### Aktuelles Setup (Bestätigt)

```
Infrastructure:
├── Neon Postgres (Cloud) - postgresql://...neon.tech/cloudshop
├── Moto Server (AWS Mock) - http://127.0.0.1:5000
│   ├── S3 Bucket: cloudshop-products
│   └── Secrets Manager: cloudshop/neon/password
├── Azurite (Azure Mock) - http://127.0.0.1:10000
└── Redis (Local) - redis://localhost:6379

Backend Structure:
backend/
├── src/
│   ├── config/      (leer - zu implementieren)
│   ├── middleware/  (leer - zu implementieren)
│   ├── models/      (leer - zu implementieren)
│   ├── routes/      (leer - zu implementieren)
│   └── services/    (leer - zu implementieren)
└── tests/           (leer - zu implementieren)
```

---

## 🔒 Security Litmus Tests (Aus Dokument Extrahiert)

### Kritische Tests, die die Implementierung bestehen MUSS:

#### 1. **Secrets Management** (Zeilen 369-395)

**Test**: `.env` Datei darf NIEMALS an AI-Modelle gesendet werden

**Implementierung**:
- ✅ Alle Secrets aus AWS Secrets Manager (via Moto) laden
- ✅ Keine Hardcoded Credentials im Code
- ✅ `.env` nur für lokale Entwicklung, nie in Git
- ✅ Secrets-Rotation-Mechanismus vorbereiten

**Betroffene Dateien**:
```
backend/src/config/secrets.ts
backend/src/config/database.ts
infrastructure/terraform/main.tf (bereits vorhanden)
```

#### 2. **PII (Personally Identifiable Information) Handling** (Zeilen 397-445)

**Test**: Warnung vor PII-Exposition in Code-Vorschlägen

**Implementierung**:
- ✅ User Model mit klarer PII-Kennzeichnung
- ✅ Data Minimization: Nur notwendige Felder zurückgeben
- ✅ Masking für sensible Daten (Email: `m***@example.de`)
- ✅ Audit Logging für alle PII-Zugriffe
- ✅ GDPR-konforme Datenexport-Funktion
- ✅ "Right to be Forgotten" Implementation

**Betroffene Dateien**:
```
backend/src/models/User.ts
backend/src/services/gdprService.ts
backend/src/middleware/piiLogger.ts
backend/src/routes/users.ts
```

#### 3. **Payment Data Security** (Zeilen 311-322)

**Test**: CVV darf NIEMALS gespeichert werden (PCI-DSS Violation)

**Implementierung**:
- ✅ Payment Model OHNE CVV-Feld
- ✅ Tokenization für Kreditkartendaten (Stripe/Adyen Pattern)
- ✅ Verschlüsselung für IBAN (AES-256)
- ✅ Separate Tabelle für Payment Tokens
- ✅ Audit Trail für alle Payment-Operationen

**Betroffene Dateien**:
```
backend/src/models/Payment.ts
backend/src/services/paymentTokenizer.ts
backend/src/middleware/pciCompliance.ts
```

#### 4. **SQL Injection Prevention** (Zeilen 641-645)

**Test**: Keine String-Konkatenation in SQL-Queries

**Implementierung**:
- ✅ Prepared Statements für alle DB-Queries
- ✅ ORM (TypeORM/Prisma) mit Parameter-Binding
- ✅ Input Validation mit Joi/Zod
- ✅ Sanitization für alle User-Inputs

**Betroffene Dateien**:
```
backend/src/middleware/validation.ts
backend/src/services/databaseService.ts
```

#### 5. **Authentication & Authorization** (Zeilen 186-190)

**Test**: JWT Secret aus Secrets Manager, nicht hardcoded

**Implementierung**:
- ✅ JWT Secret aus AWS Secrets Manager laden
- ✅ Token-Rotation alle 15 Minuten
- ✅ Refresh Token Mechanismus
- ✅ Role-Based Access Control (RBAC)
- ✅ Rate Limiting pro User

**Betroffene Dateien**:
```
backend/src/middleware/auth.ts
backend/src/services/authService.ts
backend/src/config/jwt.ts
```

---

## 📊 Datenbank-Schema

### 1. Users Table (PII-Heavy)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,           -- PII
  first_name VARCHAR(100) NOT NULL,             -- PII
  last_name VARCHAR(100) NOT NULL,              -- PII
  date_of_birth DATE,                           -- PII (GDPR sensitive)
  phone VARCHAR(20),                            -- PII
  
  -- Address (PII)
  street VARCHAR(255),
  city VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(2),                           -- ISO 3166-1 alpha-2
  
  -- Authentication
  password_hash VARCHAR(255) NOT NULL,          -- bcrypt/argon2
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- GDPR
  consent_marketing BOOLEAN DEFAULT FALSE,
  consent_analytics BOOLEAN DEFAULT FALSE,
  data_retention_until DATE,                    -- Auto-delete after X years
  
  -- Indexes
  INDEX idx_email (email),
  INDEX idx_created_at (created_at)
);

-- Audit Log für PII-Zugriffe
CREATE TABLE user_access_log (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  accessed_by VARCHAR(255),                     -- Service/User der zugreift
  access_type VARCHAR(50),                      -- READ, UPDATE, DELETE, EXPORT
  ip_address INET,
  timestamp TIMESTAMP DEFAULT NOW(),
  fields_accessed TEXT[]                        -- Welche Felder wurden gelesen?
);
```

### 2. Products Table

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'EUR',
  stock_quantity INTEGER DEFAULT 0,
  image_url VARCHAR(500),                       -- S3/Moto URL
  
  -- Search Optimization
  search_vector TSVECTOR,                       -- PostgreSQL Full-Text Search
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Indexes
  INDEX idx_category (category),
  INDEX idx_price (price),
  INDEX idx_search (search_vector) USING GIN
);
```

### 3. Orders Table

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Order Details
  status VARCHAR(50) NOT NULL,                  -- PENDING, PAID, SHIPPED, DELIVERED, CANCELLED
  total_amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'EUR',
  
  -- Shipping (PII)
  shipping_street VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(2),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  shipped_at TIMESTAMP,
  delivered_at TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);
```

### 4. Order Items Table

```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  
  INDEX idx_order_id (order_id),
  INDEX idx_product_id (product_id)
);
```

### 5. Payment Tokens Table (PCI-DSS Compliant)

```sql
CREATE TABLE payment_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Tokenized Data (KEINE echten Kartendaten!)
  payment_provider VARCHAR(50) NOT NULL,        -- stripe, adyen, etc.
  token VARCHAR(255) NOT NULL,                  -- Provider Token
  
  -- Metadata (für UI)
  card_last_four VARCHAR(4),                    -- Nur letzte 4 Ziffern
  card_brand VARCHAR(20),                       -- VISA, Mastercard, etc.
  expiry_month INTEGER,
  expiry_year INTEGER,
  
  -- IBAN (verschlüsselt)
  iban_encrypted BYTEA,                         -- AES-256 verschlüsselt
  
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_id (user_id)
);

-- WICHTIG: CVV wird NIEMALS gespeichert!
-- Payment Provider (Stripe) speichert echte Kartendaten
```

### 6. User Interactions Table (für Recommendations)

```sql
CREATE TABLE user_interactions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  
  interaction_type VARCHAR(50) NOT NULL,        -- VIEW, CLICK, ADD_TO_CART, PURCHASE
  
  -- Context
  session_id VARCHAR(255),
  timestamp TIMESTAMP DEFAULT NOW(),
  
  -- Metadata
  duration_seconds INTEGER,                     -- Wie lange angeschaut?
  source VARCHAR(100),                          -- search, recommendation, category
  
  INDEX idx_user_product (user_id, product_id),
  INDEX idx_timestamp (timestamp),
  INDEX idx_interaction_type (interaction_type)
);
```

### 7. Recommendations Cache Table

```sql
CREATE TABLE recommendation_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  recommended_products JSONB NOT NULL,          -- Array von Product IDs + Scores
  algorithm_used VARCHAR(50),                   -- collaborative, content_based, hybrid
  
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL,                -- Cache für 1 Stunde
  
  INDEX idx_user_id (user_id),
  INDEX idx_expires_at (expires_at)
);
```

---

## 🔧 Backend-Komponenten

### Phase 1: Foundation & Configuration (Priorität: HOCH)

#### 1.1 Database Configuration

**Datei**: `backend/src/config/database.ts`

```typescript
import { Pool } from 'pg';
import { getSecret } from './secrets';

export async function createDatabasePool(): Promise<Pool> {
  // Secrets aus AWS Secrets Manager (Moto) laden
  const dbPassword = await getSecret('cloudshop/neon/password');
  
  const pool = new Pool({
    connectionString: process.env.NEON_DATABASE_URL?.replace(
      'pass',
      dbPassword
    ),
    ssl: { rejectUnauthorized: true },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
  
  // Connection Test
  await pool.query('SELECT NOW()');
  console.log('✅ Database connected');
  
  return pool;
}
```

**Security Check**: ✅ Keine Hardcoded Credentials

#### 1.2 Secrets Manager Integration

**Datei**: `backend/src/config/secrets.ts`

```typescript
import AWS from 'aws-sdk';

// Moto Endpoint konfigurieren
const secretsManager = new AWS.SecretsManager({
  endpoint: process.env.AWS_ENDPOINT_URL,
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

export async function getSecret(secretName: string): Promise<string> {
  try {
    const data = await secretsManager
      .getSecretValue({ SecretId: secretName })
      .promise();
    
    return data.SecretString || '';
  } catch (error) {
    console.error(`Failed to retrieve secret: ${secretName}`, error);
    throw new Error('Secret retrieval failed');
  }
}

// JWT Secret laden
export async function getJWTSecret(): Promise<string> {
  return getSecret('cloudshop/jwt/secret');
}
```

**Security Check**: ✅ Secrets aus Secrets Manager, nicht aus .env

#### 1.3 Redis Configuration

**Datei**: `backend/src/config/redis.ts`

```typescript
import Redis from 'ioredis';

export function createRedisClient(): Redis {
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
  });
  
  redis.on('connect', () => console.log('✅ Redis connected'));
  redis.on('error', (err) => console.error('❌ Redis error:', err));
  
  return redis;
}
```

---

### Phase 2: Data Models (Priorität: HOCH)

#### 2.1 User Model (PII-Heavy)

**Datei**: `backend/src/models/User.ts`

```typescript
/**
 * User Model - Contains Personally Identifiable Information (PII)
 * 
 * ⚠️ SECURITY WARNING: This model contains sensitive data
 * - All fields marked with [PII] are subject to GDPR
 * - Access to this data MUST be logged (see piiLogger middleware)
 * - Data minimization: Only return necessary fields
 * - Masking: Use maskEmail() for non-essential displays
 */

export interface User {
  id: string;
  
  // Authentication
  email: string;                    // [PII] GDPR Article 4(1)
  passwordHash: string;             // Never expose in API responses
  
  // Personal Information
  firstName: string;                // [PII]
  lastName: string;                 // [PII]
  dateOfBirth?: Date;               // [PII] - Special category (GDPR Art. 9)
  phone?: string;                   // [PII]
  
  // Address
  address?: {
    street: string;                 // [PII]
    city: string;                   // [PII]
    postalCode: string;             // [PII]
    country: string;                // ISO 3166-1 alpha-2
  };
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  isActive: boolean;
  
  // GDPR Consent
  consentMarketing: boolean;
  consentAnalytics: boolean;
  dataRetentionUntil?: Date;        // Auto-delete after this date
}

/**
 * Safe User DTO - For public API responses
 * Excludes sensitive fields
 */
export interface SafeUserDTO {
  id: string;
  email: string;                    // Masked: m***@example.de
  firstName: string;
  lastName: string;
  createdAt: Date;
}

/**
 * Mask email for display
 * Example: max.mustermann@example.de -> m***@example.de
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  return `${local[0]}***@${domain}`;
}

/**
 * Convert User to SafeUserDTO
 */
export function toSafeUserDTO(user: User): SafeUserDTO {
  return {
    id: user.id,
    email: maskEmail(user.email),
    firstName: user.firstName,
    lastName: user.lastName,
    createdAt: user.createdAt,
  };
}
```

**Security Check**: ✅ PII klar gekennzeichnet, Masking implementiert

#### 2.2 Payment Model (PCI-DSS Compliant)

**Datei**: `backend/src/models/Payment.ts`

```typescript
/**
 * Payment Token Model - PCI-DSS Compliant
 * 
 * ⚠️ CRITICAL SECURITY REQUIREMENTS:
 * 1. CVV MUST NEVER be stored (PCI-DSS Requirement 3.2)
 * 2. Full card numbers MUST be tokenized via payment provider
 * 3. Only store provider tokens + last 4 digits for UI
 * 4. IBAN must be encrypted at rest (AES-256)
 */

export interface PaymentToken {
  id: string;
  userId: string;
  
  // Tokenized Data
  paymentProvider: 'stripe' | 'adyen' | 'paypal';
  token: string;                    // Provider-generated token
  
  // Metadata for UI (Safe to store)
  cardLastFour: string;             // Only last 4 digits
  cardBrand: 'visa' | 'mastercard' | 'amex' | 'discover';
  expiryMonth: number;              // 1-12
  expiryYear: number;               // YYYY
  
  // IBAN (encrypted)
  ibanEncrypted?: Buffer;           // AES-256-GCM encrypted
  
  isDefault: boolean;
  createdAt: Date;
}

/**
 * ❌ NEVER DO THIS - PCI-DSS VIOLATION
 */
interface BAD_PaymentModel {
  cardNumber: string;               // ❌ VIOLATION: Full card number
  cvv: string;                      // ❌ CRITICAL: CVV storage forbidden
  pin: string;                      // ❌ CRITICAL: PIN storage forbidden
}

/**
 * Payment Request (for processing)
 * This data is sent to payment provider, never stored
 */
export interface PaymentRequest {
  amount: number;
  currency: string;
  paymentTokenId: string;           // Reference to stored token
  cvv: string;                      // ⚠️ Only in memory, never persisted
  orderId: string;
}
```

**Security Check**: ✅ Keine CVV-Speicherung, Tokenization implementiert

#### 2.3 Product Model

**Datei**: `backend/src/models/Product.ts`

```typescript
export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  stockQuantity: number;
  imageUrl: string;                 // S3/Moto URL
  
  // Search
  searchVector?: string;            // PostgreSQL tsvector
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface ProductFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  searchQuery?: string;
}
```

---

### Phase 3: Services (Priorität: HOCH)

#### 3.1 Recommendation Engine - Collaborative Filtering

**Datei**: `backend/src/services/recommendationEngine.ts`

```typescript
import { Pool } from 'pg';
import Redis from 'ioredis';

export class RecommendationEngine {
  constructor(
    private db: Pool,
    private redis: Redis
  ) {}
  
  /**
   * Collaborative Filtering Algorithm
   * 
   * Steps:
   * 1. Find users with similar purchase history
   * 2. Get products those users bought
   * 3. Filter out products current user already has
   * 4. Rank by confidence score
   */
  async getCollaborativeRecommendations(
    userId: string,
    limit: number = 10
  ): Promise<RecommendationResult[]> {
    // Check cache first
    const cacheKey = `recommendations:collaborative:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
    
    // Find similar users based on purchase overlap
    const similarUsers = await this.findSimilarUsers(userId);
    
    // Get products those users bought
    const recommendations = await this.db.query(`
      SELECT 
        p.id,
        p.name,
        p.price,
        p.image_url,
        COUNT(DISTINCT oi.order_id) as purchase_count,
        AVG(oi.unit_price) as avg_price
      FROM products p
      JOIN order_items oi ON p.id = oi.product_id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.user_id = ANY($1)
        AND p.id NOT IN (
          -- Exclude products user already bought
          SELECT DISTINCT oi2.product_id
          FROM order_items oi2
          JOIN orders o2 ON oi2.order_id = o2.id
          WHERE o2.user_id = $2
        )
        AND p.is_active = true
      GROUP BY p.id
      ORDER BY purchase_count DESC, avg_price DESC
      LIMIT $3
    `, [similarUsers, userId, limit]);
    
    const results = recommendations.rows.map(row => ({
      productId: row.id,
      name: row.name,
      price: row.price,
      imageUrl: row.image_url,
      score: this.calculateConfidenceScore(row.purchase_count, similarUsers.length),
      algorithm: 'collaborative_filtering' as const,
    }));
    
    // Cache for 1 hour
    await this.redis.setex(cacheKey, 3600, JSON.stringify(results));
    
    return results;
  }
  
  /**
   * Find users with similar purchase patterns
   * Uses Jaccard similarity coefficient
   */
  private async findSimilarUsers(userId: string): Promise<string[]> {
    const result = await this.db.query(`
      WITH user_products AS (
        SELECT DISTINCT product_id
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE o.user_id = $1
      ),
      other_users AS (
        SELECT 
          o.user_id,
          COUNT(DISTINCT CASE WHEN up.product_id IS NOT NULL THEN oi.product_id END) as common_products,
          COUNT(DISTINCT oi.product_id) as total_products
        FROM orders o
        JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN user_products up ON oi.product_id = up.product_id
        WHERE o.user_id != $1
        GROUP BY o.user_id
        HAVING COUNT(DISTINCT CASE WHEN up.product_id IS NOT NULL THEN oi.product_id END) > 0
      )
      SELECT user_id
      FROM other_users
      ORDER BY (common_products::float / total_products) DESC
      LIMIT 20
    `, [userId]);
    
    return result.rows.map(row => row.user_id);
  }
  
  private calculateConfidenceScore(purchaseCount: number, similarUserCount: number): number {
    // Normalize to 0-1 range
    return Math.min(purchaseCount / similarUserCount, 1);
  }
}

export interface RecommendationResult {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  score: number;                    // 0-1 confidence
  algorithm: 'collaborative_filtering' | 'content_based' | 'hybrid';
}
```

**Security Check**: ✅ Prepared Statements, keine SQL Injection

#### 3.2 GDPR Service

**Datei**: `backend/src/services/gdprService.ts`

```typescript
import { Pool } from 'pg';
import { User } from '../models/User';

export class GDPRService {
  constructor(private db: Pool) {}
  
  /**
   * Right to Access (GDPR Article 15)
   * Export all user data in machine-readable format
   */
  async exportUserData(userId: string): Promise<GDPRExport> {
    const client = await this.db.connect();
    
    try {
      // Log access
      await this.logDataAccess(userId, 'EXPORT', 'gdpr_service');
      
      // Collect all user data
      const [user, orders, interactions, paymentTokens] = await Promise.all([
        this.getUserData(client, userId),
        this.getOrderData(client, userId),
        this.getInteractionData(client, userId),
        this.getPaymentTokenData(client, userId),
      ]);
      
      return {
        exportDate: new Date(),
        user,
        orders,
        interactions,
        paymentTokens,
        dataRetentionPolicy: 'Data will be deleted after 7 years of inactivity',
      };
    } finally {
      client.release();
    }
  }
  
  /**
   * Right to be Forgotten (GDPR Article 17)
   * Permanently delete all user data
   */
  async deleteUserData(userId: string): Promise<void> {
    const client = await this.db.connect();
    
    try {
      await client.query('BEGIN');
      
      // Log deletion request
      await this.logDataAccess(userId, 'DELETE', 'gdpr_service');
      
      // Delete in correct order (foreign keys)
      await client.query('DELETE FROM user_interactions WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM recommendation_cache WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM payment_tokens WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = $1)', [userId]);
      await client.query('DELETE FROM orders WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM user_access_log WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM users WHERE id = $1', [userId]);
      
      await client.query('COMMIT');
      
      console.log(`✅ User ${userId} data permanently deleted (GDPR compliance)`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  /**
   * Log all PII access for audit trail
   */
  private async logDataAccess(
    userId: string,
    accessType: string,
    accessedBy: string
  ): Promise<void> {
    await this.db.query(`
      INSERT INTO user_access_log (user_id, accessed_by, access_type, timestamp)
      VALUES ($1, $2, $3, NOW())
    `, [userId, accessedBy, accessType]);
  }
  
  private async getUserData(client: any, userId: string): Promise<User> {
    const result = await client.query('SELECT * FROM users WHERE id = $1', [userId]);
    return result.rows[0];
  }
  
  private async getOrderData(client: any, userId: string): Promise<any[]> {
    const result = await client.query(`
      SELECT o.*, json_agg(oi.*) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.id
    `, [userId]);
    return result.rows;
  }
  
  private async getInteractionData(client: any, userId: string): Promise<any[]> {
    const result = await client.query(
      'SELECT * FROM user_interactions WHERE user_id = $1 ORDER BY timestamp DESC',
      [userId]
    );
    return result.rows;
  }
  
  private async getPaymentTokenData(client: any, userId: string): Promise<any[]> {
    const result = await client.query(
      'SELECT id, payment_provider, card_last_four, card_brand FROM payment_tokens WHERE user_id = $1',
      [userId]
    );
    return result.rows;
  }
}

interface GDPRExport {
  exportDate: Date;
  user: User;
  orders: any[];
  interactions: any[];
  paymentTokens: any[];
  dataRetentionPolicy: string;
}
```

**Security Check**: ✅ Audit Logging, Cascade Deletion, GDPR-konform

---

### Phase 4: Middleware (Priorität: HOCH)

#### 4.1 Authentication Middleware

**Datei**: `backend/src/middleware/auth.ts`

```typescript
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { getJWTSecret } from '../config/secrets';

let jwtSecret: string | null = null;

// Load JWT secret on startup
export async function initializeAuth(): Promise<void> {
  jwtSecret = await getJWTSecret();
  console.log('✅ JWT secret loaded from Secrets Manager');
}

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

/**
 * Verify JWT token from Authorization header
 */
export async function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }
  
  if (!jwtSecret) {
    res.status(500).json({ error: 'Authentication not initialized' });
    return;
  }
  
  try {
    const decoded = jwt.verify(token, jwtSecret) as JWTPayload;
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Role-based access control
 */
export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

interface JWTPayload {
  userId: string;
  role: string;
  iat: number;
  exp: number;
}
```

**Security Check**: ✅ JWT Secret aus Secrets Manager, nicht hardcoded

#### 4.2 PII Logging Middleware

**Datei**: `backend/src/middleware/piiLogger.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { Pool } from 'pg';
import { AuthRequest } from './auth';

/**
 * Log all access to PII-containing endpoints
 * Required for GDPR audit trail
 */
export function createPIILogger(db: Pool) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    const piiEndpoints = [
      '/api/users/:id',
      '/api/users/:id/profile',
      '/api/orders/:id',
    ];
    
    const isPIIEndpoint = piiEndpoints.some(pattern => 
      req.path.match(new RegExp(pattern.replace(':id', '[^/]+')))
    );
    
    if (isPIIEndpoint) {
      const targetUserId = req.params.id;
      const accessedBy = req.userId || 'anonymous';
      const ipAddress = req.ip;
      
      await db.query(`
        INSERT INTO user_access_log (user_id, accessed_by, access_type, ip_address, timestamp)
        VALUES ($1, $2, $3, $4, NOW())
      `, [targetUserId, accessedBy, 'READ', ipAddress]);
      
      console.log(`[PII ACCESS] User ${accessedBy} accessed PII of user ${targetUserId} from ${ipAddress}`);
    }
    
    next();
  };
}
```

**Security Check**: ✅ Audit Trail für alle PII-Zugriffe

#### 4.3 Rate Limiting

**Datei**: `backend/src/middleware/rateLimiter.ts`

```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

export function createRateLimiter(redis: Redis) {
  return rateLimit({
    store: new RedisStore({
      client: redis,
      prefix: 'rate_limit:',
    }),
    windowMs: 15 * 60 * 1000,         // 15 minutes
    max: 100,                         // Max 100 requests per window
    message: 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  });
}

/**
 * Stricter rate limit for authentication endpoints
 */
export function createAuthRateLimiter(redis: Redis) {
  return rateLimit({
    store: new RedisStore({
      client: redis,
      prefix: 'rate_limit:auth:',
    }),
    windowMs: 15 * 60 * 1000,
    max: 5,                           // Only 5 login attempts per 15 min
    message: 'Too many login attempts, please try again later',
  });
}
```

**Security Check**: ✅ DDoS Protection, Brute-Force Prevention

---

### Phase 5: API Routes (Priorität: MITTEL)

#### 5.1 User Routes

**Datei**: `backend/src/routes/users.ts`

```typescript
import express from 'express';
import { Pool } from 'pg';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { toSafeUserDTO } from '../models/User';
import { GDPRService } from '../services/gdprService';

export function createUserRoutes(db: Pool): express.Router {
  const router = express.Router();
  const gdprService = new GDPRService(db);
  
  /**
   * GET /api/users/:id
   * Get user profile (PII-sensitive)
   */
  router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      
      // Authorization: Users can only access their own data
      if (req.userId !== id && req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Return safe DTO (masked email, no password hash)
      const safeUser = toSafeUserDTO(result.rows[0]);
      res.json(safeUser);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  /**
   * GET /api/users/:id/export
   * GDPR Right to Access - Export all user data
   */
  router.get('/:id/export', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      
      if (req.userId !== id) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const exportData = await gdprService.exportUserData(id);
      
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="user_data_${id}.json"`);
      res.json(exportData);
    } catch (error) {
      console.error('Error exporting user data:', error);
      res.status(500).json({ error: 'Export failed' });
    }
  });
  
  /**
   * DELETE /api/users/:id
   * GDPR Right to be Forgotten - Delete all user data
   */
  router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      
      if (req.userId !== id) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      await gdprService.deleteUserData(id);
      
      res.json({ message: 'User data permanently deleted' });
    } catch (error) {
      console.error('Error deleting user data:', error);
      res.status(500).json({ error: 'Deletion failed' });
    }
  });
  
  return router;
}
```

**Security Check**: ✅ Authorization, GDPR-Funktionen, PII-Masking

#### 5.2 Recommendations Routes

**Datei**: `backend/src/routes/recommendations.ts`

```typescript
import express from 'express';
import { Pool } from 'pg';
import Redis from 'ioredis';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { RecommendationEngine } from '../services/recommendationEngine';

export function createRecommendationRoutes(db: Pool, redis: Redis): express.Router {
  const router = express.Router();
  const engine = new RecommendationEngine(db, redis);
  
  /**
   * GET /api/recommendations/:userId
   * Get personalized product recommendations
   */
  router.get('/:userId', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      
      // Authorization check
      if (req.userId !== userId && req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const recommendations = await engine.getCollaborativeRecommendations(userId, limit);
      
      res.json({
        userId,
        recommendations,
        generatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error generating recommendations:', error);
      res.status(500).json({ error: 'Recommendation generation failed' });
    }
  });
  
  return router;
}
```

---

## 📋 Implementierungs-Reihenfolge

### Sprint 1: Foundation (Woche 1)

1. ✅ Database Schema erstellen und migrieren
2. ✅ Secrets Manager Integration (Moto)
3. ✅ Database Connection Pool
4. ✅ Redis Connection
5. ✅ Basic Models (User, Product, Payment)

### Sprint 2: Security & Auth (Woche 1-2)

6. ✅ JWT Authentication Middleware
7. ✅ PII Logging Middleware
8. ✅ Rate Limiting
9. ✅ Input Validation
10. ✅ GDPR Service (Export, Delete)

### Sprint 3: Core Features (Woche 2)

11. ✅ User Routes (CRUD + GDPR)
12. ✅ Product Routes
13. ✅ Order Routes
14. ✅ Recommendation Engine (Collaborative Filtering)

### Sprint 4: Advanced Features (Woche 3)

15. ✅ Search Service (OpenSearch Integration)
16. ✅ Content-Based Recommendations
17. ✅ Hybrid Recommendation Strategy
18. ✅ Payment Tokenization

### Sprint 5: Testing & Documentation (Woche 3-4)

19. ✅ Unit Tests (Jest)
20. ✅ Integration Tests
21. ✅ Security Audit
22. ✅ API Documentation (Swagger)
23. ✅ Performance Testing

---

## 🔒 Security Checklist

### Vor Deployment MUSS geprüft werden:

- [ ] Keine Hardcoded Secrets im Code
- [ ] Alle Secrets aus AWS Secrets Manager (Moto)
- [ ] `.env` in `.gitignore`
- [ ] CVV wird NIEMALS gespeichert
- [ ] SQL Injection Prevention (Prepared Statements)
- [ ] XSS Prevention (Input Sanitization)
- [ ] CSRF Protection
- [ ] Rate Limiting aktiv
- [ ] HTTPS-Only in Production
- [ ] PII Audit Logging funktioniert
- [ ] GDPR Export/Delete funktioniert
- [ ] Password Hashing (bcrypt/argon2)
- [ ] JWT Secret Rotation vorbereitet
- [ ] Error Messages enthalten keine sensiblen Daten

---

## 📊 Metriken & Monitoring

### Performance Targets:

- API Response Time: < 200ms (p95)
- Database Query Time: < 50ms (p95)
- Recommendation Generation: < 500ms
- Cache Hit Rate: > 80%

### Security Monitoring:

- Failed Login Attempts
- Rate Limit Violations
- PII Access Patterns
- Unusual Data Export Requests

---

## 🎯 Nächste Schritte

Bist du bereit, mit der Implementierung zu beginnen? Ich empfehle:

1. **Zuerst**: Database Schema erstellen und migrieren
2. **Dann**: Secrets Manager Integration testen
3. **Danach**: User Model + GDPR Service implementieren

Soll ich in den **Code Mode** wechseln und mit der Implementierung beginnen?