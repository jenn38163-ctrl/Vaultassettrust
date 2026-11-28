import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { requestContext } from "../services/FirestoreService";

/**
 * Retrieve the JWT secret with graceful fallback for non-injected environments.
 */
export function getJwtSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '') {
    return process.env.JWT_SECRET;
  }
  return 'sovereign_trust_os_secured_vault_jwt_key_2026';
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
    jwt.verify(token, secret, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ error: "Access Denied: Invalid or Expired Token signature" });
      }
      req.user = decoded;
      
      // Enter request context with tenant info
      requestContext.run({ 
        correlationId: (res.getHeader('x-correlation-id') as string) || '',
        tenantId: decoded.tenantId || 'tenant-default-01',
        actor: decoded.email || 'system'
      }, () => next());
    });
  } catch (err: any) {
    return res.status(500).json({ error: (err instanceof Error ? err.message : String(err)) });
  }
}
