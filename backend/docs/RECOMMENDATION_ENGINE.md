# CloudShop Recommendation Engine

## Overview

The CloudShop Recommendation Engine implements **Item-based Collaborative Filtering** to provide personalized product recommendations. The algorithm runs entirely in PostgreSQL for optimal performance without loading data into RAM.

## Algorithm: Item-based Collaborative Filtering

### Concept
"Customers who bought products YOU bought, also bought THESE products"

### How It Works

1. **Find User's Purchase History**
   - Query all products the current user has purchased
   - Extract unique product IDs from completed orders

2. **Find Similar Users**
   - Identify other users who purchased the same products
   - Count common products to measure similarity
   - Exclude the current user

3. **Aggregate Recommendations**
   - Find products those similar users also bought
   - Count purchase frequency (recommendation score)
   - Track number of similar users who bought each product

4. **Filter & Rank**
   - Exclude products the user already owns
   - Only include active products
   - Sort by recommendation score (descending)
   - Return top N results (default: 5)

### SQL Implementation

The entire algorithm runs as a single PostgreSQL query using CTEs (Common Table Expressions):

```sql
WITH user_products AS (
  -- Step 1: User's purchase history
  SELECT DISTINCT oi.product_id
  FROM order_items oi
  JOIN orders o ON oi.order_id = o.id
  WHERE o.user_id = $userId
),
similar_users AS (
  -- Step 2: Find similar users
  SELECT DISTINCT o.user_id, COUNT(DISTINCT oi.product_id) as common_products
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.id
  WHERE oi.product_id IN (SELECT product_id FROM user_products)
    AND o.user_id != $userId
  GROUP BY o.user_id
),
recommended_products AS (
  -- Step 3: Products similar users bought
  SELECT 
    oi.product_id,
    COUNT(*) as recommendation_score,
    COUNT(DISTINCT o.user_id) as similar_users_count
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.id
  WHERE o.user_id IN (SELECT user_id FROM similar_users)
    AND oi.product_id NOT IN (SELECT product_id FROM user_products)
  GROUP BY oi.product_id
)
-- Step 4: Join with product details
SELECT 
  rp.product_id,
  p.name as product_name,
  rp.recommendation_score,
  rp.similar_users_count
FROM recommended_products rp
JOIN products p ON rp.product_id = p.id
WHERE p.is_active = true
ORDER BY rp.recommendation_score DESC
LIMIT 5
```

## API Endpoints

### 1. Get Personalized Recommendations

**Endpoint:** `GET /api/recommendations`

**Authentication:** Required (JWT token)

**Query Parameters:**
- `limit` (optional): Number of recommendations (1-20, default: 5)

**Response:**
```json
{
  "userId": "uuid",
  "recommendations": [
    {
      "productId": "uuid",
      "productName": "Wireless Mouse",
      "score": 15,
      "reason": "8 similar customers also bought this"
    }
  ],
  "count": 5,
  "algorithm": "collaborative-filtering"
}
```

**Example:**
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  "http://localhost:3000/api/recommendations?limit=5"
```

### 2. Get Trending Products

**Endpoint:** `GET /api/recommendations/trending`

**Authentication:** Not required (public)

**Query Parameters:**
- `limit` (optional): Number of products (1-20, default: 5)

**Response:**
```json
{
  "trending": [
    {
      "productId": "uuid",
      "productName": "Smart Watch",
      "score": 42,
      "reason": "Trending product (most purchased in last 30 days)"
    }
  ],
  "count": 5,
  "period": "last 30 days"
}
```

**Example:**
```bash
curl "http://localhost:3000/api/recommendations/trending?limit=10"
```

### 3. Get Product Similarity

**Endpoint:** `GET /api/recommendations/similarity/:productId1/:productId2`

**Authentication:** Not required (public)

**Response:**
```json
{
  "productId1": "uuid",
  "productId2": "uuid",
  "similarityScore": 23,
  "description": "These products were purchased together 23 times"
}
```

**Example:**
```bash
curl "http://localhost:3000/api/recommendations/similarity/PRODUCT_UUID_1/PRODUCT_UUID_2"
```

## Fallback Strategy

If a user has no purchase history (new user), the system automatically falls back to **trending products**:

1. Query products purchased most frequently in the last 30 days
2. Return top N trending products
3. Response includes `"algorithm": "trending"` to indicate fallback

## Performance Optimization

### Database-First Approach
- **No RAM loading**: All calculations happen in PostgreSQL
- **Indexed queries**: Foreign keys and indexes on `user_id`, `product_id`
- **Single query**: Uses CTEs instead of multiple round-trips
- **Efficient joins**: Leverages PostgreSQL's query optimizer

### Scalability Considerations
- Query complexity: O(n) where n = number of orders
- Indexes required:
  - `orders(user_id)`
  - `order_items(order_id, product_id)`
  - `products(id, is_active)`

### Future Enhancements (Not Implemented Yet)
- Redis caching for frequently requested recommendations
- Pre-computed similarity matrices for popular products
- Real-time updates using materialized views

## Testing with Seed Data

### Running the Seed Script

```bash
cd backend
npm run seed:recommendations
```

### What Gets Created

**10 Users:**
- alice@example.com (Tech enthusiast)
- bob@example.com (Tech enthusiast)
- charlie@example.com (Fitness fan)
- diana@example.com (Fitness fan)
- eve@example.com (Home worker)
- frank@example.com (Home worker)
- grace@example.com (Fashion lover)
- henry@example.com (Fashion lover)
- iris@example.com (Home decorator)
- jack@example.com (Mixed buyer)

**Password for all users:** `Test123!`

**20 Products:**
- 5 Electronics (Headphones, Smart Watch, Laptop Stand, USB-C Hub, Mouse)
- 5 Books (Clean Code, Design Patterns, Pragmatic Programmer, Refactoring, DDD)
- 5 Clothing (T-Shirt, Jeans, Running Shoes, Hoodie, Cap)
- 5 Home (Coffee Maker, Desk Lamp, Water Bottle, Plant Pots, Blanket)

**Purchase Patterns:**
- Tech enthusiasts buy electronics + programming books
- Fitness fans buy smart watch + running shoes + water bottle
- Home workers buy desk items + coffee maker + books
- Fashion lovers buy clothing items together
- Creates overlapping patterns for collaborative filtering

### Testing Recommendations

1. **Login as Alice** (Tech enthusiast):
   ```bash
   # Login
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"alice@example.com","password":"Test123!"}'
   
   # Get recommendations (should suggest programming books)
   curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:3000/api/recommendations
   ```

2. **Login as Charlie** (Fitness fan):
   ```bash
   # Should recommend hoodie, water bottle (similar to Diana)
   ```

3. **Login as Eve** (Home worker):
   ```bash
   # Should recommend books, coffee maker (similar to Frank)
   ```

## Code Structure

```
backend/src/
├── services/
│   └── recommendationService.ts    # Core algorithm implementation
├── controllers/
│   └── recommendationController.ts # API request handlers
├── routes/
│   └── recommendations.ts          # Route definitions
└── scripts/
    └── seed-recommendations.ts     # Test data generator
```

## Service Functions

### `getRecommendations(userId, limit)`
- Main collaborative filtering algorithm
- Returns personalized recommendations
- Throws error if database query fails

### `getTrendingProducts(limit)`
- Fallback for users without purchase history
- Returns most purchased products in last 30 days
- Public endpoint (no authentication required)

### `getRecommendationsWithFallback(userId, limit)`
- Wrapper function with automatic fallback
- Tries personalized recommendations first
- Falls back to trending if no results

### `getProductSimilarity(productId1, productId2)`
- Calculates how often two products are bought together
- Returns count of co-purchases
- Useful for "frequently bought together" features

## Security Considerations

### Authentication
- Personalized recommendations require JWT authentication
- Trending products are public (no sensitive data)
- User IDs are validated before querying

### Data Privacy
- Only aggregated purchase data is used
- No PII (names, addresses) in recommendation queries
- Complies with GDPR (anonymized analytics)

### SQL Injection Prevention
- Uses Prisma's `$queryRaw` with parameterized queries
- All user inputs are properly escaped
- UUID validation for product IDs

## Monitoring & Debugging

### Logging
All recommendation requests are logged:
```
[Recommendations] Generating recommendations for user: uuid
✅ [Recommendations] Found 5 recommendations
```

### Error Handling
- Database errors are caught and logged
- Returns 500 with generic error message (no data leakage)
- Fallback to trending on algorithm failure

### Performance Metrics
Monitor these queries in PostgreSQL:
```sql
-- Check slow queries
SELECT * FROM pg_stat_statements 
WHERE query LIKE '%user_products%' 
ORDER BY mean_exec_time DESC;

-- Check index usage
SELECT * FROM pg_stat_user_indexes 
WHERE schemaname = 'public';
```

## Future Improvements

### Short-term
1. Add Redis caching (TTL: 1 hour)
2. Implement rate limiting per user
3. Add A/B testing framework
4. Track recommendation click-through rates

### Long-term
1. Hybrid algorithm (collaborative + content-based)
2. Real-time recommendations using streaming data
3. Machine learning model for better predictions
4. Personalized ranking based on user preferences

## References

- [Collaborative Filtering - Wikipedia](https://en.wikipedia.org/wiki/Collaborative_filtering)
- [Item-based Collaborative Filtering Recommendation Algorithms](https://dl.acm.org/doi/10.1145/371920.372071)
- [PostgreSQL Performance Tuning](https://www.postgresql.org/docs/current/performance-tips.html)