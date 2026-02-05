/**
 * Request Logger Middleware
 * 
 * Logs all incoming requests for debugging purposes.
 * 
 * ⚠️ WARNING: This logs request bodies, which may contain sensitive data!
 * Only use in development mode. In production, use a proper logging solution
 * that filters sensitive fields.
 */

import { Request, Response, NextFunction } from 'express';

/**
 * Sensitive fields that should be masked in logs
 */
const SENSITIVE_FIELDS = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'cvv',
  'cardNumber',
  'ssn',
  'iban',
];

/**
 * Mask sensitive fields in an object
 */
function maskSensitiveData(obj: any): any {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => maskSensitiveData(item));
  }

  const masked: any = {};
  
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    // Check if field is sensitive
    const isSensitive = SENSITIVE_FIELDS.some(field => 
      lowerKey.includes(field.toLowerCase())
    );

    if (isSensitive && typeof value === 'string') {
      // Mask the value
      masked[key] = '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      // Recursively mask nested objects
      masked[key] = maskSensitiveData(value);
    } else {
      masked[key] = value;
    }
  }

  return masked;
}

/**
 * Request logger middleware
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  // Log request
  console.log('\n' + '='.repeat(80));
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  console.log('='.repeat(80));

  // Log headers (excluding sensitive ones)
  const safeHeaders = { ...req.headers };
  delete safeHeaders.authorization;
  delete safeHeaders.cookie;
  console.log('Headers:', JSON.stringify(safeHeaders, null, 2));

  // Log query parameters
  if (Object.keys(req.query).length > 0) {
    console.log('Query:', JSON.stringify(req.query, null, 2));
  }

  // Log request body (with sensitive data masked)
  if (req.body && Object.keys(req.body).length > 0) {
    const maskedBody = maskSensitiveData(req.body);
    console.log('Body:', JSON.stringify(maskedBody, null, 2));
  }

  // Log response
  const originalSend = res.send;
  res.send = function (data: any): Response {
    const duration = Date.now() - startTime;
    
    console.log('-'.repeat(80));
    console.log(`Response: ${res.statusCode} (${duration}ms)`);
    
    // Log response body for non-2xx responses or in verbose mode
    if (res.statusCode >= 400 || process.env.VERBOSE_LOGGING === 'true') {
      try {
        const responseData = typeof data === 'string' ? JSON.parse(data) : data;
        const maskedResponse = maskSensitiveData(responseData);
        console.log('Response Body:', JSON.stringify(maskedResponse, null, 2));
      } catch (e) {
        // If parsing fails, just log the raw data (truncated)
        const dataStr = String(data);
        console.log('Response Body:', dataStr.substring(0, 500));
      }
    }
    
    console.log('='.repeat(80) + '\n');
    
    return originalSend.call(this, data);
  };

  next();
}

/**
 * Development-only logger (more verbose)
 */
export function devLogger(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV === 'development') {
    requestLogger(req, res, next);
  } else {
    next();
  }
}

/**
 * Simple access log (production-safe)
 */
export function accessLogger(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logLine = `${new Date().toISOString()} | ${req.method} ${req.url} | ${res.statusCode} | ${duration}ms | ${req.ip}`;
    console.log(logLine);
  });

  next();
}

// Made with Bob
