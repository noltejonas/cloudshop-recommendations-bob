/**
 * Authentication Middleware
 * 
 * Validates JWT tokens and protects routes.
 * Uses Secrets Service to load JWT secret securely.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJWTSecret } from '../services/secrets';

// JWT secret cache (loaded on startup)
let jwtSecret: string | null = null;

/**
 * JWT Payload interface
 */
export interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

/**
 * Extended Request interface with user data
 */
export interface AuthRequest extends Request {
  user?: JWTPayload;
  userId?: string;
}

/**
 * Initialize authentication (load JWT secret)
 * Call this on app startup!
 */
export async function initializeAuth(): Promise<void> {
  try {
    jwtSecret = await getJWTSecret();
    console.log('✅ [Auth] JWT secret loaded successfully');
  } catch (error: any) {
    console.error('❌ [Auth] Failed to load JWT secret:', error.message);
    throw new Error('Authentication initialization failed');
  }
}

/**
 * Get JWT secret (throws if not initialized)
 */
function getSecret(): string {
  if (!jwtSecret) {
    throw new Error('Authentication not initialized. Call initializeAuth() first.');
  }
  return jwtSecret;
}

/**
 * Generate JWT token for a user
 */
export function generateToken(userId: string, email: string): string {
  const secret = getSecret();
  
  const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
    userId,
    email,
  };

  return jwt.sign(payload, secret, {
    expiresIn: '24h', // Token expires in 24 hours
    issuer: 'cloudshop-api',
  });
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): JWTPayload {
  const secret = getSecret();
  
  try {
    const decoded = jwt.verify(token, secret, {
      issuer: 'cloudshop-api',
    }) as JWTPayload;

    return decoded;
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
}

/**
 * Authentication middleware
 * Validates JWT token from Authorization header
 */
export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'No authorization header provided',
      });
      return;
    }

    // Check Bearer format
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Invalid authorization format',
        message: 'Authorization header must be in format: Bearer <token>',
      });
      return;
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided',
      });
      return;
    }

    // Verify token
    const decoded = verifyToken(token);

    // Attach user data to request
    req.user = decoded;
    req.userId = decoded.userId;

    console.log(`[Auth] User authenticated: ${decoded.email} (${decoded.userId})`);

    next();
  } catch (error: any) {
    console.error('[Auth] Authentication failed:', error.message);

    res.status(401).json({
      error: 'Authentication failed',
      message: error.message,
    });
  }
}

/**
 * Optional authentication middleware
 * Attaches user data if token is valid, but doesn't fail if missing
 */
export function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      req.user = decoded;
      req.userId = decoded.userId;
    }

    next();
  } catch (error) {
    // Silently fail for optional auth
    next();
  }
}

/**
 * Require specific user (for accessing own resources)
 */
export function requireSelfOrAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const targetUserId = req.params.userId || req.params.id;
  const currentUserId = req.userId;

  if (!currentUserId) {
    res.status(401).json({
      error: 'Authentication required',
    });
    return;
  }

  // Allow if accessing own resource
  if (currentUserId === targetUserId) {
    next();
    return;
  }

  // TODO: Check if user is admin
  // For now, deny access
  res.status(403).json({
    error: 'Access denied',
    message: 'You can only access your own resources',
  });
}

// Made with Bob
