# Secrets Management Guide

## 🔐 Overview

CloudShop uses AWS Secrets Manager for secure secret storage. In local development, we use **Moto** (AWS mock server) to simulate Secrets Manager.

---

## 🚀 Quick Start

### 1. Start Moto Server

```bash
# From project root
./start-cloudshop.sh

# Or manually
moto_server -p 5000
```

### 2. Initialize Secrets

```bash
cd backend
npm run init-secrets
```

This creates the following secrets in Moto:
- `cloudshop/app/jwt_secret` - JWT signing key
- `cloudshop/app/encryption_key` - For IBAN encryption
- `cloudshop/neon/password` - Database password
- `cloudshop/stripe/secret_key` - Stripe API key

### 3. Verify Secrets

```bash
# Check if secrets exist
aws secretsmanager list-secrets \
  --endpoint-url http://127.0.0.1:5000 \
  --region us-east-1

# Get a specific secret
aws secretsmanager get-secret-value \
  --secret-id cloudshop/app/jwt_secret \
  --endpoint-url http://127.0.0.1:5000 \
  --region us-east-1
```

---

## 📝 Usage in Code

### Load a Secret

```typescript
import { getSecret, getJWTSecret } from '@/services/secrets';

// Generic secret
const apiKey = await getSecret('cloudshop/api/key', 'API_KEY_FALLBACK');

// Pre-defined helpers
const jwtSecret = await getJWTSecret();
const encryptionKey = await getEncryptionKey();
```

### Fallback Behavior

If Secrets Manager is unavailable, the service falls back to environment variables:

```typescript
// Tries Secrets Manager first, then falls back to process.env.JWT_SECRET
const secret = await getSecret('cloudshop/app/jwt_secret', 'JWT_SECRET');
```

**Warning Log Example:**
```
⚠️  [Secrets] Failed to load cloudshop/app/jwt_secret from Secrets Manager
⚠️  [Secrets] Using fallback from env: JWT_SECRET
```

---

## 🏗️ Architecture

```
┌─────────────────┐
│  Application    │
│   Startup       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ initializeSecrets()│
│  - JWT Secret   │
│  - Encryption   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────┐
│ Secrets Service │────▶│ Moto Server  │
│  (with cache)   │     │ :5000        │
└────────┬────────┘     └──────────────┘
         │
         │ Fallback
         ▼
┌─────────────────┐
│ Environment Vars│
│  (.env file)    │
└─────────────────┘
```

---

## 🔄 Secret Rotation

### Manual Rotation (Development)

```bash
# Re-run init script with new values
npm run init-secrets
```

### Clear Cache

```typescript
import { clearSecretCache } from '@/services/secrets';

// Force reload of all secrets
clearSecretCache();
```

---

## 🧪 Testing

### Test Secret Loading

```typescript
import { getSecret, checkSecretsManagerHealth } from '@/services/secrets';

// Health check
const isHealthy = await checkSecretsManagerHealth();
console.log('Secrets Manager available:', isHealthy);

// Load secret
try {
  const secret = await getSecret('cloudshop/app/jwt_secret');
  console.log('Secret loaded successfully');
} catch (error) {
  console.error('Failed to load secret:', error);
}
```

---

## 🚨 Troubleshooting

### Problem: "Failed to load secret"

**Cause:** Moto server not running or secret doesn't exist

**Solution:**
```bash
# 1. Check if Moto is running
curl http://127.0.0.1:5000

# 2. Initialize secrets
npm run init-secrets

# 3. Verify secret exists
aws secretsmanager get-secret-value \
  --secret-id cloudshop/app/jwt_secret \
  --endpoint-url http://127.0.0.1:5000
```

### Problem: "ECONNREFUSED"

**Cause:** Moto server not accessible

**Solution:**
```bash
# Start Moto
moto_server -p 5000

# Or use the start script
./start-cloudshop.sh
```

### Problem: Fallback to .env not working

**Cause:** Environment variable not set

**Solution:**
```bash
# Add to .env
JWT_SECRET=your-fallback-secret-here
ENCRYPTION_KEY=your-encryption-key-here
```

---

## 🔒 Security Best Practices

### ✅ DO:
- Use Secrets Manager in production
- Rotate secrets regularly
- Use strong, random secrets (32+ bytes)
- Keep fallback secrets in `.env` (not committed)
- Clear cache after rotation

### ❌ DON'T:
- Hardcode secrets in code
- Commit `.env` to Git
- Log secret values
- Share secrets in chat/email
- Use weak or predictable secrets

---

## 📊 Secret Naming Convention

```
cloudshop/{service}/{secret_name}

Examples:
- cloudshop/app/jwt_secret
- cloudshop/app/encryption_key
- cloudshop/neon/password
- cloudshop/stripe/secret_key
- cloudshop/sendgrid/api_key
```

---

## 🌍 Environment-Specific Configuration

### Local Development (Moto)

```env
AWS_ENDPOINT_URL=http://127.0.0.1:5000
AWS_ACCESS_KEY_ID=testing
AWS_SECRET_ACCESS_KEY=testing
AWS_REGION=us-east-1
```

### Production (Real AWS)

```env
# No AWS_ENDPOINT_URL (uses real AWS)
AWS_REGION=eu-central-1
# Use IAM roles instead of access keys
```

---

## 📚 Additional Resources

- [AWS Secrets Manager Documentation](https://docs.aws.amazon.com/secretsmanager/)
- [Moto Documentation](https://docs.getmoto.org/)
- [Security Best Practices](../../SECURITY_LITMUS_TESTS.md)