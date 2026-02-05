/**
 * Authentication Controller
 * 
 * Handles user registration and login.
 * Uses bcrypt for password hashing and JWT for authentication.
 */

import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { getPrisma } from '../config/database';
import { generateToken } from '../middleware/auth';

const SALT_ROUNDS = 10; // bcrypt salt rounds (minimum 10 for security)

/**
 * Register a new user
 * 
 * POST /api/auth/register
 * Body: { email, password, firstName, lastName }
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Validate input
    if (!email || !password || !firstName || !lastName) {
      res.status(400).json({
        error: 'Validation error',
        message: 'Email, password, firstName, and lastName are required',
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        error: 'Validation error',
        message: 'Invalid email format',
      });
      return;
    }

    // Validate password strength
    if (password.length < 8) {
      res.status(400).json({
        error: 'Validation error',
        message: 'Password must be at least 8 characters long',
      });
      return;
    }

    const prisma = getPrisma();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(409).json({
        error: 'User already exists',
        message: 'A user with this email already exists',
      });
      return;
    }

    // Hash password with bcrypt
    console.log('[Auth] Hashing password with bcrypt...');
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
      },
    });

    console.log(`✅ [Auth] User registered: ${email} (${user.id})`);

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    // Return user data (without password hash!)
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error: any) {
    console.error('[Auth] Registration error:', error);

    res.status(500).json({
      error: 'Registration failed',
      message: 'An error occurred during registration',
    });
  }
}

/**
 * Login user
 * 
 * POST /api/auth/login
 * Body: { email, password }
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      res.status(400).json({
        error: 'Validation error',
        message: 'Email and password are required',
      });
      return;
    }

    const prisma = getPrisma();

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not (security best practice)
      res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password',
      });
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      res.status(403).json({
        error: 'Account disabled',
        message: 'Your account has been disabled',
      });
      return;
    }

    // Verify password with bcrypt
    console.log('[Auth] Verifying password...');
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password',
      });
      return;
    }

    // Update last login timestamp
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    console.log(`✅ [Auth] User logged in: ${email} (${user.id})`);

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    // Return user data and token
    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        lastLogin: user.lastLogin,
      },
      token,
    });
  } catch (error: any) {
    console.error('[Auth] Login error:', error);

    res.status(500).json({
      error: 'Login failed',
      message: 'An error occurred during login',
    });
  }
}

/**
 * Get current user profile
 * 
 * GET /api/auth/me
 * Requires authentication
 */
export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  try {
    // User ID is attached by auth middleware
    const userId = (req as any).userId;

    if (!userId) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const prisma = getPrisma();

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
        lastLogin: true,
        isActive: true,
        marketingConsent: true,
        analyticsConsent: true,
        // Don't include passwordHash!
      },
    });

    if (!user) {
      res.status(404).json({
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      user,
    });
  } catch (error: any) {
    console.error('[Auth] Get current user error:', error);

    res.status(500).json({
      error: 'Failed to get user profile',
    });
  }
}

// Made with Bob
