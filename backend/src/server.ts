/**
 * CloudShop Backend Server
 * 
 * Main entry point for the Express application.
 */

import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import configuration and middleware
import { initializePrisma } from './config/database';
import { initializeSecrets } from './services/secrets';
import { initializeAuth } from './middleware/auth';
import { devLogger, accessLogger } from './middleware/logger';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import recommendationRoutes from './routes/recommendations';
import orderRoutes from './routes/orders';

const app: Application = express();
const PORT = process.env.PORT || 3000;

/**
 * Configure middleware
 */
function configureMiddleware(app: Application): void {
  // Security headers
  app.use(helmet());

  // CORS
  app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  }));

  // Compression
  app.use(compression());

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Logging
  if (process.env.NODE_ENV === 'development') {
    app.use(devLogger); // Verbose logging in development
  } else {
    app.use(accessLogger); // Simple access log in production
  }
}

/**
 * Configure routes
 */
function configureRoutes(app: Application): void {
  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/orders', orderRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: 'Not found',
      message: `Route ${req.method} ${req.url} not found`,
    });
  });

  // Error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Server] Error:', err);

    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });
}

/**
 * Initialize application
 */
async function initializeApp(): Promise<void> {
  console.log('🚀 Starting CloudShop Backend...\n');

  try {
    // 1. Initialize Secrets
    console.log('[1/3] Initializing secrets...');
    await initializeSecrets();

    // 2. Initialize Database
    console.log('[2/3] Connecting to database...');
    await initializePrisma();

    // 3. Initialize Authentication
    console.log('[3/3] Initializing authentication...');
    await initializeAuth();

    console.log('\n✅ All services initialized successfully!\n');
  } catch (error: any) {
    console.error('\n❌ Initialization failed:', error.message);
    console.error('\nPlease check:');
    console.error('  1. Moto server is running (http://127.0.0.1:5000)');
    console.error('  2. Secrets are initialized (npm run init-secrets)');
    console.error('  3. Database is accessible (.env DATABASE_URL)');
    console.error('\nExiting...\n');
    process.exit(1);
  }
}

/**
 * Start server
 */
async function startServer(): Promise<void> {
  // Initialize app
  await initializeApp();

  // Configure middleware and routes
  configureMiddleware(app);
  configureRoutes(app);

  // Start listening
  app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log(`🎉 CloudShop Backend is running!`);
    console.log('='.repeat(60));
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/health`);
    console.log(`🔐 Auth:   http://localhost:${PORT}/api/auth`);
    console.log('='.repeat(60));
    console.log(`\n💡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📊 Database: Connected to Neon Postgres`);
    console.log(`🔒 Secrets: Loaded from ${process.env.AWS_ENDPOINT_URL ? 'Moto' : 'AWS'}`);
    console.log('\n✨ Ready to accept requests!\n');
  });
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

// Made with Bob
