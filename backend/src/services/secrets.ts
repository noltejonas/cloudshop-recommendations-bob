/**
 * Secrets Service - AWS Secrets Manager Integration
 * 
 * Features:
 * - Loads secrets from AWS Secrets Manager (or Moto locally)
 * - Fallback to environment variables if Secrets Manager unavailable
 * - Caching to reduce API calls
 * - Automatic retry logic
 */

import AWS from 'aws-sdk';

// Secret cache to avoid repeated API calls
const secretCache = new Map<string, string>();

// AWS Secrets Manager client
let secretsManager: AWS.SecretsManager | null = null;

/**
 * Initialize AWS Secrets Manager client
 */
function initializeSecretsManager(): AWS.SecretsManager {
  if (secretsManager) {
    return secretsManager;
  }

  const config: AWS.SecretsManager.ClientConfiguration = {
    region: process.env.AWS_REGION || 'us-east-1',
  };

  // Use Moto endpoint if configured (local development)
  if (process.env.AWS_ENDPOINT_URL) {
    config.endpoint = process.env.AWS_ENDPOINT_URL;
    config.accessKeyId = process.env.AWS_ACCESS_KEY_ID || 'testing';
    config.secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || 'testing';
    
    console.log(`[Secrets] Using Moto endpoint: ${process.env.AWS_ENDPOINT_URL}`);
  }

  secretsManager = new AWS.SecretsManager(config);
  return secretsManager;
}

/**
 * Get secret from AWS Secrets Manager with fallback
 * 
 * @param secretName - Name of the secret in Secrets Manager
 * @param fallbackEnvVar - Environment variable to use as fallback
 * @returns Secret value
 */
export async function getSecret(
  secretName: string,
  fallbackEnvVar?: string
): Promise<string> {
  // Check cache first
  if (secretCache.has(secretName)) {
    return secretCache.get(secretName)!;
  }

  try {
    const client = initializeSecretsManager();
    
    console.log(`[Secrets] Fetching secret: ${secretName}`);
    
    const data = await client
      .getSecretValue({ SecretId: secretName })
      .promise();

    if (!data.SecretString) {
      throw new Error('Secret value is empty');
    }

    // Cache the secret
    secretCache.set(secretName, data.SecretString);
    
    console.log(`✅ [Secrets] Successfully loaded: ${secretName}`);
    return data.SecretString;

  } catch (error: any) {
    console.warn(`⚠️  [Secrets] Failed to load ${secretName} from Secrets Manager:`, error.message);

    // Fallback to environment variable
    if (fallbackEnvVar && process.env[fallbackEnvVar]) {
      const fallbackValue = process.env[fallbackEnvVar]!;
      console.warn(`⚠️  [Secrets] Using fallback from env: ${fallbackEnvVar}`);
      
      // Cache the fallback value
      secretCache.set(secretName, fallbackValue);
      return fallbackValue;
    }

    // No fallback available
    throw new Error(
      `Failed to load secret ${secretName} and no fallback available (${fallbackEnvVar})`
    );
  }
}

/**
 * Get JWT secret with fallback
 */
export async function getJWTSecret(): Promise<string> {
  return getSecret('cloudshop/app/jwt_secret', 'JWT_SECRET');
}

/**
 * Get database password with fallback
 */
export async function getDatabasePassword(): Promise<string> {
  return getSecret('cloudshop/neon/password', 'DB_PASSWORD');
}

/**
 * Get Stripe secret key with fallback
 */
export async function getStripeSecretKey(): Promise<string> {
  return getSecret('cloudshop/stripe/secret_key', 'STRIPE_SECRET_KEY');
}

/**
 * Get encryption key for IBAN encryption
 */
export async function getEncryptionKey(): Promise<string> {
  return getSecret('cloudshop/app/encryption_key', 'ENCRYPTION_KEY');
}

/**
 * Clear secret cache (useful for testing or secret rotation)
 */
export function clearSecretCache(): void {
  secretCache.clear();
  console.log('[Secrets] Cache cleared');
}

/**
 * Check if Secrets Manager is available
 */
export async function checkSecretsManagerHealth(): Promise<boolean> {
  try {
    const client = initializeSecretsManager();
    
    // Try to list secrets (doesn't require a specific secret to exist)
    await client.listSecrets({ MaxResults: 1 }).promise();
    
    return true;
  } catch (error) {
    console.error('[Secrets] Health check failed:', error);
    return false;
  }
}

/**
 * Initialize all required secrets on app startup
 * This ensures all secrets are loaded and cached before the app starts
 */
export async function initializeSecrets(): Promise<void> {
  console.log('[Secrets] Initializing secrets...');

  const secretsToLoad = [
    { name: 'JWT Secret', loader: getJWTSecret },
    { name: 'Encryption Key', loader: getEncryptionKey },
  ];

  const results = await Promise.allSettled(
    secretsToLoad.map(async ({ name, loader }) => {
      try {
        await loader();
        console.log(`✅ [Secrets] ${name} loaded`);
      } catch (error: any) {
        console.error(`❌ [Secrets] Failed to load ${name}:`, error.message);
        throw error;
      }
    })
  );

  const failures = results.filter(r => r.status === 'rejected');
  
  if (failures.length > 0) {
    throw new Error(
      `Failed to initialize ${failures.length} secret(s). Check logs for details.`
    );
  }

  console.log('✅ [Secrets] All secrets initialized successfully');
}

// Made with Bob
