import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { requestContext } from "../services/FirestoreService";

let ephemeralDevJwtSecret: string | null = null;

/**
 * Retrieve the JWT secret.
 * Fails closed in production if JWT_SECRET is missing or blank.
 * Uses a process-ephemeral 256-bit random secret in non-production environments.
 */
export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('[FATAL_CONFIG_ERROR] JWT_SECRET environment variable must be configured in production.');
  }
  if (!ephemeralDevJwtSecret) {
    ephemeralDevJwtSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralDevJwtSecret;
}

// Extend Express Request type locally or ensure it's compatible
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * Middleware to verify JWT tokens from the Authorization header.
 * Integrates with the Sovereign Trust OS correlation context and multi-tenancy model.
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: "Access Denied: Missing Authorization Bearer Token" });
  }

  try {
    const secret = getJwtSecret();
    jwt.verify(token, secret, { algorithms: ['HS256'] }, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ error: "Access Denied: Invalid or Expired Token signature" });
      }
      if (!decoded || typeof decoded !== 'object' || typeof decoded.tenantId !== 'string' || decoded.tenantId.trim() === '') {
        return res.status(403).json({ error: "Access Denied: Token is missing mandatory tenantId claim" });
      }
      req.user = decoded;
      
      // Enter request context with strict server-verified tenant info
      requestContext.run({ 
        correlationId: (res.getHeader('x-correlation-id') as string) || '',
        tenantId: decoded.tenantId,
        actor: decoded.email || decoded.userId || 'authenticated-user'
      }, () => next());
    });
  } catch (err: any) {
    return res.status(500).json({ error: (err instanceof Error ? err.message : String(err)) });
  }
}

/**
 * Role-based authorization middleware.
 * Rejects unauthenticated requests (401) and unauthorized roles (403).
 */
export function requireRole(allowedRoles: string[]) {
  const normalizedAllowed = new Set(allowedRoles.map(r => r.trim().toLowerCase()));
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: "Access Denied: Authentication required" });
    }
    const userRole = typeof user.role === 'string' ? user.role.trim().toLowerCase() : '';
    if (!userRole || !normalizedAllowed.has(userRole)) {
      return res.status(403).json({
        error: "Access Denied: Insufficient role privileges for this operation",
        requiredRoles: allowedRoles
      });
    }
    return next();
  };
}

