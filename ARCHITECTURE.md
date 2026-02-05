# CloudShop Recommendations Engine - Architektur-Diagramm

## 🏗️ System-Architektur

```mermaid
graph TB
    subgraph "Frontend Layer"
        FE[React Frontend<br/>TypeScript]
    end
    
    subgraph "API Gateway"
        API[Express API Server<br/>Port 3000]
        AUTH[Auth Middleware<br/>JWT Verification]
        RATE[Rate Limiter<br/>Redis-backed]
        PII[PII Logger<br/>Audit Trail]
    end
    
    subgraph "Business Logic"
        USER[User Service<br/>PII Handling]
        PROD[Product Service<br/>Catalog Management]
        REC[Recommendation Engine<br/>Collaborative + Content-Based]
        SEARCH[Search Service<br/>Full-Text Search]
        GDPR[GDPR Service<br/>Export + Delete]
        PAY[Payment Service<br/>Tokenization]
    end
    
    subgraph "Data Layer"
        DB[(Neon Postgres<br/>Cloud Database)]
        REDIS[(Redis<br/>localhost:6379)]
        S3[S3 Bucket<br/>Moto Mock<br/>Port 5000]
        SECRETS[Secrets Manager<br/>Moto Mock<br/>Port 5000]
    end
    
    FE -->|REST API| API
    API --> AUTH
    AUTH --> RATE
    RATE --> PII
    
    PII --> USER
    PII --> PROD
    PII --> REC
    PII --> SEARCH
    PII --> GDPR
    PII --> PAY
    
    USER --> DB
    PROD --> DB
    REC --> DB
    REC --> REDIS
    SEARCH --> DB
    GDPR --> DB
    PAY --> DB
    
    USER --> SECRETS
    AUTH --> SECRETS
    PAY --> SECRETS
    
    PROD --> S3
    
    style AUTH fill:#ff6b6b
    style PII fill:#ff6b6b
    style SECRETS fill:#ff6b6b
    style GDPR fill:#4ecdc4
    style PAY fill:#ffe66d
```

## 🔒 Security Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Auth
    participant Secrets
    participant DB
    participant Audit
    
    Client->>API: Request with JWT
    API->>Auth: Verify Token
    Auth->>Secrets: Get JWT Secret
    Secrets-->>Auth: Return Secret
    Auth->>Auth: Validate Token
    
    alt Token Valid
        Auth->>API: User Authenticated
        API->>Audit: Log PII Access
        Audit->>DB: Insert Audit Log
        API->>DB: Execute Query
        DB-->>API: Return Data
        API->>API: Mask Sensitive Data
        API-->>Client: Safe Response
    else Token Invalid
        Auth-->>Client: 403 Forbidden
    end
```

## 📊 Datenbank-Schema

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ PAYMENT_TOKENS : has
    USERS ||--o{ USER_INTERACTIONS : performs
    USERS ||--o{ USER_ACCESS_LOG : tracked_in
    
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : included_in
    PRODUCTS ||--o{ USER_INTERACTIONS : interacted_with
    
    USERS {
        uuid id PK
        string email "PII"
        string first_name "PII"
        string last_name "PII"
        date date_of_birth "PII-Special"
        string phone "PII"
        string street "PII"
        string city "PII"
        string postal_code "PII"
        string password_hash
        boolean consent_marketing
        boolean consent_analytics
        timestamp created_at
    }
    
    PAYMENT_TOKENS {
        uuid id PK
        uuid user_id FK
        string payment_provider
        string token "Tokenized"
        string card_last_four "Safe"
        string card_brand
        int expiry_month
        int expiry_year
        bytea iban_encrypted "AES-256"
    }
    
    PRODUCTS {
        uuid id PK
        string sku
        string name
        text description
        string category
        decimal price
        int stock_quantity
        string image_url "S3/Moto"
        tsvector search_vector
        boolean is_active
    }
    
    ORDERS {
        uuid id PK
        uuid user_id FK
        string status
        decimal total_amount
        string shipping_street "PII"
        string shipping_city "PII"
        timestamp created_at
    }
    
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        decimal unit_price
        decimal total_price
    }
    
    USER_INTERACTIONS {
        bigint id PK
        uuid user_id FK
        uuid product_id FK
        string interaction_type
        string session_id
        timestamp timestamp
    }
    
    USER_ACCESS_LOG {
        bigint id PK
        uuid user_id FK
        string accessed_by
        string access_type
        inet ip_address
        text[] fields_accessed
        timestamp timestamp
    }
```

## 🔐 Security Layers

```mermaid
graph LR
    subgraph "Layer 1: Network"
        HTTPS[HTTPS Only]
        CORS[CORS Policy]
    end
    
    subgraph "Layer 2: Authentication"
        JWT[JWT Tokens]
        REFRESH[Refresh Tokens]
    end
    
    subgraph "Layer 3: Authorization"
        RBAC[Role-Based Access]
        OWNER[Ownership Check]
    end
    
    subgraph "Layer 4: Input Validation"
        SANITIZE[Input Sanitization]
        VALIDATE[Schema Validation]
    end
    
    subgraph "Layer 5: Data Protection"
        ENCRYPT[Encryption at Rest]
        MASK[Data Masking]
        AUDIT[Audit Logging]
    end
    
    subgraph "Layer 6: Rate Limiting"
        GLOBAL[Global Rate Limit]
        USER[Per-User Limit]
        AUTH_LIMIT[Auth Endpoint Limit]
    end
    
    HTTPS --> JWT
    JWT --> RBAC
    RBAC --> SANITIZE
    SANITIZE --> ENCRYPT
    ENCRYPT --> GLOBAL
```

## 🚀 Recommendation Engine Flow

```mermaid
graph TD
    START[User Request] --> CACHE{Check Redis Cache}
    
    CACHE -->|Hit| RETURN[Return Cached Results]
    CACHE -->|Miss| COLLAB[Collaborative Filtering]
    
    COLLAB --> SIMILAR[Find Similar Users]
    SIMILAR --> PRODUCTS[Get Their Products]
    PRODUCTS --> FILTER[Filter Already Owned]
    FILTER --> SCORE[Calculate Confidence Score]
    
    SCORE --> CONTENT[Content-Based Filtering]
    CONTENT --> CATEGORY[Analyze User Preferences]
    CATEGORY --> MATCH[Match Product Attributes]
    
    MATCH --> HYBRID[Hybrid Strategy]
    HYBRID --> WEIGHT[Weight & Combine Scores]
    WEIGHT --> TOP[Select Top 10]
    
    TOP --> STORE[Store in Redis Cache]
    STORE --> RETURN
    
    style CACHE fill:#4ecdc4
    style STORE fill:#4ecdc4
    style HYBRID fill:#ffe66d
```

## 📦 Deployment Architecture

```mermaid
graph TB
    subgraph "Local Development"
        DEV[Developer Machine]
        MOTO[Moto Server<br/>Port 5000]
        AZURITE[Azurite<br/>Port 10000]
        REDIS_LOCAL[Redis<br/>Port 6379]
    end
    
    subgraph "Cloud Services"
        NEON[(Neon Postgres<br/>Cloud Database)]
    end
    
    subgraph "Backend Application"
        APP[Express Server<br/>Port 3000]
        CONFIG[Config Loader]
        SERVICES[Business Services]
    end
    
    DEV --> APP
    APP --> CONFIG
    CONFIG --> MOTO
    CONFIG --> AZURITE
    CONFIG --> REDIS_LOCAL
    CONFIG --> NEON
    
    APP --> SERVICES
    SERVICES --> NEON
    SERVICES --> REDIS_LOCAL
    SERVICES --> MOTO
    
    style NEON fill:#4ecdc4
    style MOTO fill:#ff6b6b
    style AZURITE fill:#ff6b6b
```

## 🔄 GDPR Data Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant GDPR Service
    participant Database
    participant Audit Log
    
    rect rgb(200, 220, 255)
        Note over User,Audit Log: Right to Access (Data Export)
        User->>API: GET /api/users/:id/export
        API->>GDPR Service: exportUserData(userId)
        GDPR Service->>Audit Log: Log Export Request
        GDPR Service->>Database: Collect All User Data
        Database-->>GDPR Service: User, Orders, Interactions
        GDPR Service-->>API: JSON Export
        API-->>User: Download user_data.json
    end
    
    rect rgb(255, 200, 200)
        Note over User,Audit Log: Right to be Forgotten (Deletion)
        User->>API: DELETE /api/users/:id
        API->>GDPR Service: deleteUserData(userId)
        GDPR Service->>Audit Log: Log Deletion Request
        GDPR Service->>Database: BEGIN TRANSACTION
        GDPR Service->>Database: DELETE user_interactions
        GDPR Service->>Database: DELETE payment_tokens
        GDPR Service->>Database: DELETE orders
        GDPR Service->>Database: DELETE users
        GDPR Service->>Database: COMMIT
        Database-->>GDPR Service: Success
        GDPR Service-->>API: Deletion Complete
        API-->>User: 200 OK
    end
```

## 🎯 API Endpoints Overview

```mermaid
graph LR
    subgraph "Public Endpoints"
        LOGIN[POST /api/auth/login]
        REGISTER[POST /api/auth/register]
    end
    
    subgraph "Protected Endpoints"
        USER[GET /api/users/:id]
        EXPORT[GET /api/users/:id/export]
        DELETE[DELETE /api/users/:id]
        
        PRODUCTS[GET /api/products]
        SEARCH[POST /api/search]
        
        RECS[GET /api/recommendations/:userId]
        
        ORDERS[GET /api/orders/:userId]
        CREATE_ORDER[POST /api/orders]
    end
    
    subgraph "Admin Endpoints"
        ADMIN_USERS[GET /api/admin/users]
        ADMIN_AUDIT[GET /api/admin/audit-logs]
    end
    
    LOGIN --> USER
    REGISTER --> USER
    
    USER --> EXPORT
    USER --> DELETE
    USER --> RECS
    USER --> ORDERS
    
    style LOGIN fill:#4ecdc4
    style REGISTER fill:#4ecdc4
    style EXPORT fill:#ffe66d
    style DELETE fill:#ff6b6b
```

## 📈 Performance Optimization

```mermaid
graph TD
    REQUEST[API Request] --> CACHE_CHECK{Redis Cache?}
    
    CACHE_CHECK -->|Hit| FAST[Return Cached<br/>~10ms]
    CACHE_CHECK -->|Miss| DB_QUERY[Database Query]
    
    DB_QUERY --> OPTIMIZE{Query Optimized?}
    OPTIMIZE -->|Yes| FAST_DB[Indexed Query<br/>~50ms]
    OPTIMIZE -->|No| SLOW_DB[Full Scan<br/>~500ms]
    
    FAST_DB --> CACHE_STORE[Store in Redis]
    SLOW_DB --> CACHE_STORE
    
    CACHE_STORE --> RETURN[Return Response]
    FAST --> RETURN
    
    style FAST fill:#4ecdc4
    style CACHE_STORE fill:#4ecdc4
    style SLOW_DB fill:#ff6b6b
```

## 🔍 Monitoring & Observability

```mermaid
graph TB
    subgraph "Application Metrics"
        REQ_COUNT[Request Count]
        RESP_TIME[Response Time]
        ERROR_RATE[Error Rate]
    end
    
    subgraph "Security Metrics"
        FAILED_AUTH[Failed Auth Attempts]
        RATE_LIMIT[Rate Limit Violations]
        PII_ACCESS[PII Access Patterns]
    end
    
    subgraph "Business Metrics"
        REC_QUALITY[Recommendation Quality]
        CACHE_HIT[Cache Hit Rate]
        USER_ACTIVITY[User Activity]
    end
    
    subgraph "Alerts"
        ALERT_HIGH_ERROR[High Error Rate]
        ALERT_SECURITY[Security Incident]
        ALERT_PERFORMANCE[Performance Degradation]
    end
    
    REQ_COUNT --> ALERT_PERFORMANCE
    ERROR_RATE --> ALERT_HIGH_ERROR
    FAILED_AUTH --> ALERT_SECURITY
    RATE_LIMIT --> ALERT_SECURITY
    
    style ALERT_SECURITY fill:#ff6b6b
    style ALERT_HIGH_ERROR fill:#ffe66d
```

---

## 📚 Technologie-Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: pg (PostgreSQL driver)

### Datenbanken
- **Primary**: Neon Postgres (Cloud)
- **Cache**: Redis (Local)
- **Search**: PostgreSQL Full-Text Search (tsvector)

### Security
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Secrets**: AWS Secrets Manager (via Moto)
- **Rate Limiting**: express-rate-limit + Redis

### Infrastructure
- **IaC**: Terraform
- **AWS Mock**: Moto Server
- **Azure Mock**: Azurite
- **Container**: Docker (optional)

### Testing
- **Unit Tests**: Jest
- **Integration Tests**: Supertest
- **E2E Tests**: Playwright (optional)

---

## 🎯 Nächste Schritte

1. **Phase 1**: Database Schema implementieren
2. **Phase 2**: Core Services (User, Product, Auth)
3. **Phase 3**: Recommendation Engine
4. **Phase 4**: Security Middleware
5. **Phase 5**: Testing & Documentation

Bereit für die Implementierung? Wechsle in den **Code Mode**!