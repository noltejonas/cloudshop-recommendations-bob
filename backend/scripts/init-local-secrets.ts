#!/usr/bin/env tsx
/**
 * Initialize Local Secrets in Moto
 * 
 * This script creates all required secrets in the local Moto server
 * for development and testing purposes.
 * 
 * Usage:
 *   npm run init-secrets
 *   or
 *   tsx scripts/init-local-secrets.ts
 */

import AWS from 'aws-sdk';
import crypto from 'crypto';

// Configure AWS SDK for Moto
const secretsManager = new AWS.SecretsManager({
  endpoint: process.env.AWS_ENDPOINT_URL || 'http://127.0.0.1:5000',
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'testing',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'testing',
});

/**
 * Generate a secure random secret
 */
function generateSecret(length: number = 32): string {
  return crypto.randomBytes(length).toString('base64');
}

/**
 * Create or update a secret in Secrets Manager
 */
async function createOrUpdateSecret(
  secretName: string,
  secretValue: string,
  description: string
): Promise<void> {
  try {
    // Try to create the secret
    await secretsManager
      .createSecret({
        Name: secretName,
        SecretString: secretValue,
        Description: description,
      })
      .promise();

    console.log(`✅ Created secret: ${secretName}`);
  } catch (error: any) {
    if (error.code === 'ResourceExistsException') {
      // Secret already exists, update it
      await secretsManager
        .putSecretValue({
          SecretId: secretName,
          SecretString: secretValue,
        })
        .promise();

      console.log(`✅ Updated existing secret: ${secretName}`);
    } else {
      throw error;
    }
  }
}

/**
 * Main initialization function
 */
async function initializeSecrets(): Promise<void> {
  console.log('🔐 Initializing local secrets in Moto...\n');

  const secrets = [
    {
      name: 'cloudshop/app/jwt_secret',
      value: generateSecret(32),
      description: 'JWT signing secret for authentication tokens',
    },
    {
      name: 'cloudshop/app/encryption_key',
      value: generateSecret(32),
      description: 'Encryption key for sensitive data (IBAN, etc.)',
    },
    {
      name: 'cloudshop/neon/password',
      value: process.env.DB_PASSWORD || 'local-dev-password',
      description: 'Neon Postgres database password',
    },
    {
      name: 'cloudshop/stripe/secret_key',
      value: process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key_for_local_dev',
      description: 'Stripe API secret key for payment processing',
    },
  ];

  try {
    // Check if Moto is running
    console.log('Checking Moto connection...');
    await secretsManager.listSecrets({ MaxResults: 1 }).promise();
    console.log('✅ Moto is running\n');

    // Create all secrets
    for (const secret of secrets) {
      await createOrUpdateSecret(secret.name, secret.value, secret.description);
    }

    console.log('\n🎉 All secrets initialized successfully!');
    console.log('\nYou can now start the application with:');
    console.log('  npm run dev\n');

    // Display secret names (NOT values!)
    console.log('📋 Initialized secrets:');
    secrets.forEach(s => {
      console.log(`  - ${s.name}`);
    });

  } catch (error: any) {
    console.error('\n❌ Failed to initialize secrets:', error.message);
    
    if (error.code === 'ECONNREFUSED' || error.code === 'NetworkingError') {
      console.error('\n⚠️  Moto server is not running!');
      console.error('Start Moto with:');
      console.error('  moto_server -p 5000\n');
      console.error('Or use the start script:');
      console.error('  ./start-cloudshop.sh\n');
    }
    
    process.exit(1);
  }
}

// Run the script
initializeSecrets();

// Made with Bob
