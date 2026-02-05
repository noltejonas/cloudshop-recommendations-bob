/**
 * Authentication Routes
 * 
 * Handles user registration, login, and profile access.
 */

import { Router } from 'express';
import { register, login, getCurrentUser } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 * 
 * Body:
 * {
 *   "email": "user@example.com",
 *   "password": "securePassword123",
 *   "firstName": "John",
 *   "lastName": "Doe"
 * }
 * 
 * Response:
 * {
 *   "message": "User registered successfully",
 *   "user": { ... },
 *   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 * }
 */
router.post('/register', register);

/**
 * POST /api/auth/login
 * Login with email and password
 * 
 * Body:
 * {
 *   "email": "user@example.com",
 *   "password": "securePassword123"
 * }
 * 
 * Response:
 * {
 *   "message": "Login successful",
 *   "user": { ... },
 *   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 * }
 */
router.post('/login', login);

/**
 * GET /api/auth/me
 * Get current user profile
 * Requires authentication
 * 
 * Headers:
 * Authorization: Bearer <token>
 * 
 * Response:
 * {
 *   "user": {
 *     "id": "uuid",
 *     "email": "user@example.com",
 *     "firstName": "John",
 *     "lastName": "Doe",
 *     ...
 *   }
 * }
 */
router.get('/me', authenticate, getCurrentUser);

export default router;

// Made with Bob
