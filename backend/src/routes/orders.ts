/**
 * Order Routes
 * API endpoints for order management
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} from '../controllers/orderController';

const router = Router();

// All order routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private
 */
router.post('/', createOrder);

/**
 * @route   GET /api/orders
 * @desc    Get all orders for authenticated user
 * @access  Private
 * @query   status - Filter by order status (optional)
 * @query   limit - Number of orders to return (default: 10)
 * @query   offset - Pagination offset (default: 0)
 */
router.get('/', getOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get a specific order by ID
 * @access  Private
 */
router.get('/:id', getOrderById);

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private
 */
router.post('/:id/cancel', cancelOrder);

export default router;

// Made with Bob