/**
 * Database Configuration - Prisma Client with Retry Logic
 * 
 * Features:
 * - Automatic reconnection on connection loss
 * - Exponential backoff retry strategy
 * - Connection pooling
 * - Graceful shutdown handling
 */

import { PrismaClient } from '@prisma/client';

// Singleton instance
let prisma: PrismaClient | null = null;

// Retry configuration
const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000; // 30 seconds

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 */
function getRetryDelay(attempt: number): number {
  const delay = INITIAL_RETRY_DELAY * Math.pow(2, attempt);
  return Math.min(delay, MAX_RETRY_DELAY);
}

/**
 * Initialize Prisma Client with retry logic
 */
export async function initializePrisma(): Promise<PrismaClient> {
  if (prisma) {
    return prisma;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      console.log(`[Database] Connecting to Neon Postgres (attempt ${attempt + 1}/${MAX_RETRIES})...`);

      // Create Prisma Client
      prisma = new PrismaClient({
        log: process.env.NODE_ENV === 'development' 
          ? ['query', 'info', 'warn', 'error']
          : ['error'],
        errorFormat: 'pretty',
      });

      // Test connection
      await prisma.$connect();
      
      // Verify connection with a simple query
      await prisma.$queryRaw`SELECT 1`;

      console.log('✅ [Database] Connected to Neon Postgres successfully');
      
      // Setup graceful shutdown
      setupGracefulShutdown();
      
      return prisma;

    } catch (error) {
      lastError = error as Error;
      console.error(`❌ [Database] Connection attempt ${attempt + 1} failed:`, error);

      // Disconnect if partially connected
      if (prisma) {
        await prisma.$disconnect().catch(() => {});
        prisma = null;
      }

      // Don't retry on the last attempt
      if (attempt < MAX_RETRIES - 1) {
        const delay = getRetryDelay(attempt);
        console.log(`⏳ [Database] Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  // All retries failed
  throw new Error(
    `Failed to connect to database after ${MAX_RETRIES} attempts. Last error: ${lastError?.message}`
  );
}

/**
 * Get Prisma Client instance
 * Throws error if not initialized
 */
export function getPrisma(): PrismaClient {
  if (!prisma) {
    throw new Error('Prisma client not initialized. Call initializePrisma() first.');
  }
  return prisma;
}

/**
 * Setup graceful shutdown handlers
 */
function setupGracefulShutdown(): void {
  const shutdown = async (signal: string) => {
    console.log(`\n[Database] Received ${signal}, closing database connection...`);
    
    if (prisma) {
      try {
        await prisma.$disconnect();
        console.log('✅ [Database] Connection closed gracefully');
      } catch (error) {
        console.error('❌ [Database] Error during shutdown:', error);
      }
    }
    
    process.exit(0);
  };

  // Handle different termination signals
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGUSR2', () => shutdown('SIGUSR2')); // nodemon restart
}

/**
 * Health check - verify database connection
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const client = getPrisma();
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('[Database] Health check failed:', error);
    return false;
  }
}

/**
 * Manually disconnect (for testing)
 */
export async function disconnectPrisma(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    prisma = null;
    console.log('[Database] Disconnected');
  }
}

// Made with Bob
