/**
 * Authentication Utilities
 * 
 * JWT token generation/validation and password hashing
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Token valid for 7 days

export interface JWTPayload {
  tenant_id: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * Hash a password using bcrypt
 * @param password - Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verify a password against its hash
 * @param password - Plain text password
 * @param hash - Hashed password
 * @returns True if password matches
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token
 * @param payload - Token payload (tenant_id, email)
 * @returns JWT token string
 */
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token string
 * @returns Decoded payload
 * @throws Error if token is invalid or expired
 */
export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
}

/**
 * Generate a unique API key for tenants
 * Format: tk_<64 char hex>
 * @returns API key string
 */
export function generateApiKey(): string {
  const randomBytes = crypto.randomBytes(32);
  return 'tk_' + randomBytes.toString('hex');
}

/**
 * Extract JWT token from Authorization header
 * @param authHeader - Authorization header value
 * @returns Token string or null
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
}

/**
 * Middleware helper to require authentication
 * Use in API routes to verify JWT token
 * 
 * @param request - Next.js request object
 * @returns Tenant ID from token
 * @throws Error if not authenticated
 */
export async function requireAuth(request: Request): Promise<string> {
  const authHeader = request.headers.get('Authorization');
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    throw new Error('No authentication token provided');
  }

  try {
    const payload = verifyToken(token);
    return payload.tenant_id;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

/**
 * Verify API key authentication (for widget/extension)
 * 
 * @param request - Next.js request object
 * @returns API key string
 * @throws Error if no API key provided
 */
export function extractApiKey(request: Request): string | null {
  // Try header first
  const headerKey = request.headers.get('X-API-Key');
  if (headerKey) {
    return headerKey;
  }

  // Try query parameter
  const url = new URL(request.url);
  const queryKey = url.searchParams.get('api_key');
  if (queryKey) {
    return queryKey;
  }

  return null;
}
