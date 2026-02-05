# GDPR API Documentation

## 🔒 GDPR Compliance Endpoints

CloudShop implements GDPR Articles 15 & 17 for user data rights.

---

## Endpoints

### 1. Data Export (Right to Access)

**GET** `/api/users/:userId/export`

Export all personal data stored about the user.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:** `200 OK`
```json
{
  "exportDate": "2026-01-29T10:00:00.000Z",
  "userId": "uuid-here",
  "personalData": {
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+49 30 12345678",
    "createdAt": "2026-01-15T10:00:00.000Z",
    "lastLogin": "2026-01-29T09:00:00.000Z"
  },
  "addresses": [
    {
      "street": "Musterstraße 123",
      "city": "Berlin",
      "postalCode": "10115",
      "country": "DE",
      "type": "SHIPPING"
    }
  ],
  "orders": [
    {
      "id": "order-uuid",
      "status": "DELIVERED",
      "totalAmount": 99.99,
      "currency": "EUR",
      "createdAt": "2026-01-20T10:00:00.000Z",
      "items": [
        {
          "productId": "product-uuid",
          "quantity": 2,
          "unitPrice": 49.99
        }
      ]
    }
  ],
  "interactions": [
    {
      "productId": "product-uuid",
      "interactionType": "VIEW",
      "timestamp": "2026-01-29T09:30:00.000Z"
    }
  ],
  "paymentMethods": [
    {
      "provider": "STRIPE",
      "cardLast4": "4242",
      "cardBrand": "visa"
    }
  ],
  "consent": {
    "marketing": true,
    "analytics": false
  },
  "dataRetentionPolicy": "Data will be retained for 7 years after last activity, or until deletion is requested."
}
```

**File Download:**
The response includes headers for file download:
```
Content-Type: application/json
Content-Disposition: attachment; filename="user_data_<userId>_<timestamp>.json"
```

---

### 2. Deletion Summary

**GET** `/api/users/:userId/deletion-summary`

Get a summary of what data will be deleted.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:** `200 OK`
```json
{
  "user": true,
  "addressCount": 2,
  "orderCount": 5,
  "interactionCount": 150,
  "paymentMethodCount": 1
}
```

---

### 3. Account Deletion (Right to be Forgotten)

**DELETE** `/api/users/:userId`

Permanently delete all user data.

⚠️ **WARNING:** This action is IRREVERSIBLE!

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:** `200 OK`
```json
{
  "message": "Account and all associated data permanently deleted",
  "deletedAt": "2026-01-29T10:00:00.000Z"
}
```

**What gets deleted:**
- User account
- All addresses
- All user interactions
- All payment methods
- All access logs

**What gets ANONYMIZED (NOT deleted - GoBD compliance):**
- Orders (userId set to NULL, shipping address anonymized)
- Order items (kept for tax/accounting purposes)

⚠️ **IMPORTANT:** Orders are anonymized, not deleted, to comply with German GoBD (10-year retention requirement for transactions).

---

## Testing with curl

### 1. Export User Data

```bash
# Get your token from login/register first
TOKEN="your-jwt-token-here"
USER_ID="your-user-id-here"

curl -X GET "http://localhost:3000/api/users/${USER_ID}/export" \
  -H "Authorization: Bearer ${TOKEN}" \
  -o user_data.json

# View the exported data
cat user_data.json | jq
```

### 2. Get Deletion Summary

```bash
curl -X GET "http://localhost:3000/api/users/${USER_ID}/deletion-summary" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 3. Delete Account

```bash
# ⚠️ WARNING: This permanently deletes all data!
curl -X DELETE "http://localhost:3000/api/users/${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

---

## Security & Authorization

### Access Control

- Users can **ONLY** access their own data
- User ID in URL must match authenticated user ID
- Attempting to access another user's data returns `403 Forbidden`

### Audit Logging

All GDPR operations are logged in the `user_access_log` table:

```sql
SELECT * FROM user_access_log 
WHERE access_type IN ('EXPORT', 'DELETE')
ORDER BY timestamp DESC;
```

---

## GDPR Compliance Details

### Article 15 - Right to Access

✅ **Implemented:**
- Complete data export in machine-readable format (JSON)
- Includes all personal data categories
- Includes data processing information
- Includes data retention policy

### Article 17 - Right to be Forgotten

✅ **Implemented:**
- Complete data deletion
- Cascade deletion of all related data
- Irreversible deletion (no soft delete)
- Audit log entry before deletion

---

## Error Responses

### 401 Unauthorized
```json
{
  "error": "Authentication required",
  "message": "No authorization header provided"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied",
  "message": "You can only access your own data"
}
```

### 404 Not Found
```json
{
  "error": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Data export failed",
  "message": "Failed to export user data: <error details>"
}
```

---

## Implementation Notes

### Data Included in Export

✅ **Included:**
- Personal information (name, email, phone)
- Addresses
- Order history
- User interactions (last 1000)
- Payment method metadata (last 4 digits only)
- Consent preferences

❌ **NOT Included:**
- Password hashes (security)
- Full payment tokens (security)
- Encrypted IBAN (security)
- Other users' data

### Deletion Process

The deletion follows this order:
1. Log deletion request
2. **ANONYMIZE orders** (userId → NULL, shipping address → "DELETED USER")
3. Delete user interactions
4. Delete payment methods
5. Delete addresses
6. Delete access logs
7. Delete user account

**GoBD Compliance:**
- Orders and order items are **ANONYMIZED, not deleted**
- Required for 10-year tax retention in Germany
- Shipping addresses are overwritten with "DELETED USER"
- Order totals and items remain intact for accounting

All operations are wrapped in a database transaction to ensure atomicity.

---

## Best Practices

### For Frontend Developers

1. **Confirm before deletion:**
   ```javascript
   if (confirm('Are you sure? This action cannot be undone!')) {
     await deleteAccount(userId);
   }
   ```

2. **Show deletion summary first:**
   ```javascript
   const summary = await getDeletionSummary(userId);
   console.log(`Will delete: ${summary.orderCount} orders, ${summary.addressCount} addresses`);
   ```

3. **Handle file download:**
   ```javascript
   const response = await fetch(`/api/users/${userId}/export`, {
     headers: { 'Authorization': `Bearer ${token}` }
   });
   const blob = await response.blob();
   const url = window.URL.createObjectURL(blob);
   const a = document.createElement('a');
   a.href = url;
   a.download = `user_data_${userId}.json`;
   a.click();
   ```

---

## Compliance Checklist

- [x] Right to Access implemented
- [x] Right to be Forgotten implemented
- [x] Data export in machine-readable format
- [x] Complete data deletion (no soft delete)
- [x] Audit logging for all operations
- [x] Authorization checks
- [x] Data retention policy documented
- [x] User consent tracking
- [ ] Data breach notification (TODO)
- [ ] Data portability to other services (TODO)

---

## Support

For questions about GDPR compliance, contact your Data Protection Officer (DPO).