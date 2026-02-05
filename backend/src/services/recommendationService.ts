/**
 * Recommendation Service
 * 
 * Item-based Collaborative Filtering Algorithm
 * "Customers who bought products YOU bought, also bought THESE products"
 * 
 * Performance: All calculations done in PostgreSQL (no RAM loading)
 */

import { getPrisma } from '../config/database';

export interface Recommendation {
  productId: string;
  productName: string;
  score: number;
  reason: string;
  price: number;
  currency: string;
  category: string;
  imageUrl: string | null;
}

/**
 * Get product recommendations for a user
 * 
 * Algorithm:
 * 1. Find products the user has purchased
 * 2. Find other users who purchased those same products
 * 3. Count which OTHER products those users bought most frequently
 * 4. Exclude products the user already owns
 * 5. Return top N recommendations
 * 
 * @param userId - User ID to get recommendations for
 * @param limit - Number of recommendations to return (default: 5)
 */
export async function getRecommendations(
  userId: string,
  limit: number = 5
): Promise<Recommendation[]> {
  const prisma = getPrisma();

  console.log(`[Recommendations] Generating recommendations for user: ${userId}`);

  try {
    // Define result type for raw query
    type RecommendationQueryResult = {
      product_id: string;
      product_name: string;
      recommendation_score: bigint;
      similar_users_count: bigint;
      price: any; // Decimal type
      currency: string;
      category: string;
      image_url: string | null;
    };

    // Use raw SQL for performance (all calculations in database)
    const recommendations = await prisma.$queryRaw<RecommendationQueryResult[]>`
      WITH user_products AS (
        -- Step 1: Get products the current user has purchased
        SELECT DISTINCT oi.product_id
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE o.user_id = ${userId}::uuid
          AND oi.product_id IS NOT NULL
      ),
      similar_users AS (
        -- Step 2: Find users who bought the same products
        SELECT DISTINCT o.user_id, COUNT(DISTINCT oi.product_id) as common_products
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE oi.product_id IN (SELECT product_id FROM user_products)
          AND o.user_id != ${userId}::uuid
          AND o.user_id IS NOT NULL
        GROUP BY o.user_id
        HAVING COUNT(DISTINCT oi.product_id) > 0
      ),
      recommended_products AS (
        -- Step 3: Find products those similar users bought
        SELECT
          oi.product_id,
          COUNT(*) as recommendation_score,
          COUNT(DISTINCT o.user_id) as similar_users_count
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.user_id IN (SELECT user_id FROM similar_users)
          AND oi.product_id IS NOT NULL
          -- Step 4: Exclude products user already owns
          AND oi.product_id NOT IN (SELECT product_id FROM user_products)
        GROUP BY oi.product_id
      )
      -- Step 5: Join with product details and return top N
      SELECT
        rp.product_id,
        p.name as product_name,
        p.price,
        p.currency,
        p.category,
        p.image_url,
        rp.recommendation_score,
        rp.similar_users_count
      FROM recommended_products rp
      JOIN products p ON rp.product_id = p.id
      WHERE p.is_active = true
      ORDER BY rp.recommendation_score DESC, rp.similar_users_count DESC
      LIMIT ${limit}
    `;

    // Convert BigInt to Number and format results
    const formattedRecommendations: Recommendation[] = recommendations.map((rec: RecommendationQueryResult): Recommendation => ({
      productId: rec.product_id,
      productName: rec.product_name,
      score: Number(rec.recommendation_score),
      reason: `${rec.similar_users_count} similar customers also bought this`,
      price: parseFloat(rec.price.toString()),
      currency: rec.currency,
      category: rec.category,
      imageUrl: rec.image_url,
    }));

    console.log(`✅ [Recommendations] Found ${formattedRecommendations.length} recommendations`);

    return formattedRecommendations;
  } catch (error: any) {
    console.error('[Recommendations] Error generating recommendations:', error);
    throw new Error(`Failed to generate recommendations: ${error.message}`);
  }
}

/**
 * Get trending products (most purchased recently)
 * Fallback when user has no purchase history
 */
export async function getTrendingProducts(limit: number = 5): Promise<Recommendation[]> {
  const prisma = getPrisma();

  console.log('[Recommendations] Getting trending products...');

  try {
    type TrendingQueryResult = {
      product_id: string;
      product_name: string;
      purchase_count: bigint;
      price: any;
      currency: string;
      category: string;
      image_url: string | null;
    };

    const trending = await prisma.$queryRaw<TrendingQueryResult[]>`
      SELECT
        oi.product_id,
        p.name as product_name,
        p.price,
        p.currency,
        p.category,
        p.image_url,
        COUNT(*) as purchase_count
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= NOW() - INTERVAL '30 days'
        AND p.is_active = true
        AND oi.product_id IS NOT NULL
      GROUP BY oi.product_id, p.name, p.price, p.currency, p.category, p.image_url
      ORDER BY purchase_count DESC
      LIMIT ${limit}
    `;

    return trending.map((item: TrendingQueryResult): Recommendation => ({
      productId: item.product_id,
      productName: item.product_name,
      score: Number(item.purchase_count),
      reason: 'Trending product (most purchased in last 30 days)',
      price: parseFloat(item.price.toString()),
      currency: item.currency,
      category: item.category,
      imageUrl: item.image_url,
    }));
  } catch (error: any) {
    console.error('[Recommendations] Error getting trending products:', error);
    throw new Error(`Failed to get trending products: ${error.message}`);
  }
}

/**
 * Get recommendations with fallback to trending
 * If user has no purchase history, return trending products
 */
export async function getRecommendationsWithFallback(
  userId: string,
  limit: number = 5
): Promise<Recommendation[]> {
  try {
    const recommendations = await getRecommendations(userId, limit);

    if (recommendations.length === 0) {
      console.log('[Recommendations] No personalized recommendations, falling back to trending');
      return getTrendingProducts(limit);
    }

    return recommendations;
  } catch (error) {
    console.error('[Recommendations] Error, falling back to trending:', error);
    return getTrendingProducts(limit);
  }
}

/**
 * Get product similarity score
 * How often are two products bought together?
 */
export async function getProductSimilarity(
  productId1: string,
  productId2: string
): Promise<number> {
  const prisma = getPrisma();

  try {
    const result = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(DISTINCT o.id) as count
      FROM orders o
      JOIN order_items oi1 ON o.id = oi1.order_id
      JOIN order_items oi2 ON o.id = oi2.order_id
      WHERE oi1.product_id = ${productId1}::uuid
        AND oi2.product_id = ${productId2}::uuid
    `;

    return Number(result[0]?.count || 0);
  } catch (error: any) {
    console.error('[Recommendations] Error calculating similarity:', error);
    return 0;
  }
}

// Made with Bob
