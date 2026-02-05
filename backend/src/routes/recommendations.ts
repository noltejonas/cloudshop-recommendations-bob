/**
 * Recommendation Routes
 * 
 * API endpoints for product recommendations
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getRecommendationsForUser,
  getTrending,
  getSimilarity,
} from '../controllers/recommendationController';

const router = Router();

/**
 * GET /api/recommendations
 * Get personalized recommendations for authenticated user
 * Requires authentication
 */
router.get('/', authenticate, getRecommendationsForUser);

/**
 * GET /api/recommendations/trending
 * Get trending products (public endpoint)
 */
router.get('/trending', getTrending);

/**
 * GET /api/recommendations/similarity/:productId1/:productId2
 * Get similarity score between two products
 */
router.get('/similarity/:productId1/:productId2', getSimilarity);

export default router;

// Made with Bob
