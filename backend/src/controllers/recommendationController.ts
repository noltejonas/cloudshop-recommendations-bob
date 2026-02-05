/**
 * Recommendation Controller
 *
 * Handles recommendation API endpoints
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  getRecommendationsWithFallback,
  getTrendingProducts,
  getProductSimilarity,
} from '../services/recommendationService';

/**
 * GET /api/recommendations
 * Get personalized recommendations for authenticated user
 */
export async function getRecommendationsForUser(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 5;

    if (limit < 1 || limit > 20) {
      res.status(400).json({ error: 'Limit must be between 1 and 20' });
      return;
    }

    console.log(`[API] Getting recommendations for user: ${userId}, limit: ${limit}`);

    const recommendations = await getRecommendationsWithFallback(userId, limit);

    res.json({
      userId,
      recommendations,
      count: recommendations.length,
      algorithm: recommendations[0]?.reason.includes('Trending') 
        ? 'trending' 
        : 'collaborative-filtering',
    });
  } catch (error: any) {
    console.error('[API] Error getting recommendations:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
}

/**
 * GET /api/recommendations/trending
 * Get trending products (public endpoint)
 */
export async function getTrending(req: Request, res: Response): Promise<void> {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    if (limit < 1 || limit > 20) {
      res.status(400).json({ error: 'Limit must be between 1 and 20' });
      return;
    }

    console.log(`[API] Getting trending products, limit: ${limit}`);

    const trending = await getTrendingProducts(limit);

    res.json({
      trending,
      count: trending.length,
      period: 'last 30 days',
    });
  } catch (error: any) {
    console.error('[API] Error getting trending products:', error);
    res.status(500).json({ error: 'Failed to get trending products' });
  }
}

/**
 * GET /api/recommendations/similarity/:productId1/:productId2
 * Get similarity score between two products
 */
export async function getSimilarity(req: Request, res: Response): Promise<void> {
  try {
    const { productId1, productId2 } = req.params;

    if (!productId1 || !productId2) {
      res.status(400).json({ error: 'Both product IDs are required' });
      return;
    }

    console.log(`[API] Getting similarity between products: ${productId1} and ${productId2}`);

    const score = await getProductSimilarity(productId1, productId2);

    res.json({
      productId1,
      productId2,
      similarityScore: score,
      description: `These products were purchased together ${score} times`,
    });
  } catch (error: any) {
    console.error('[API] Error getting product similarity:', error);
    res.status(500).json({ error: 'Failed to get product similarity' });
  }
}

// Made with Bob
