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

export interface TenantStatusRecord {
  id: string;
  name: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface TenantMembershipRecord {
  userId: string;
  tenantId: string;
  role: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  verified: boolean;
}

const tenantRegistry = new Map<string, TenantStatusRecord>();
const membershipRegistry = new Map<string, TenantMembershipRecord>();

function seedDefaultTenants(): void {
  const defaults: TenantStatusRecord[] = [
    { id: 'tenant-default-01', name: 'Sovereign Trust Enterprise', status: 'ACTIVE' },
    { id: 'tenant-remic-02', name: 'REMIC Global Treasury', status: 'ACTIVE' },
    { id: 'tenant-intl-03', name: 'Sovereign Core International', status: 'ACTIVE' }
  ];
  for (const t of defaults) {
    if (!tenantRegistry.has(t.id)) {
      tenantRegistry.set(t.id, t);
    }
  }
}

seedDefaultTenants();

export function registerTenant(record: { id: string; name: string; status?: 'ACTIVE' | 'SUSPENDED' }): void {
  if (!record.id || !record.id.trim()) return;
  tenantRegistry.set(record.id.trim(), {
    id: record.id.trim(),
    name: record.name || record.id.trim(),
    status: record.status || 'ACTIVE'
  });
}

export function setTenantStatus(tenantId: string, status: 'ACTIVE' | 'SUSPENDED'): void {
  const existing = tenantRegistry.get(tenantId);
  if (existing) {
    existing.status = status;
  }
}

export function getTenantStatus(tenantId: string): TenantStatusRecord | undefined {
  return tenantRegistry.get(tenantId);
}

export function isTenantActive(tenantId: string): boolean {
  const tenant = tenantRegistry.get(tenantId);
  return Boolean(tenant && tenant.status === 'ACTIVE');
}

export function registerMembership(record: {
  userId: string;
  tenantId: string;
  role: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  verified?: boolean;
}): void {
  if (!record.userId || !record.tenantId) return;
  membershipRegistry.set(record.userId, {
    userId: record.userId,
    tenantId: record.tenantId,
    role: record.role || 'Operator',
    status: record.status || 'ACTIVE',
    verified: record.verified !== undefined ? record.verified : true
  });
}

export function setMembershipStatus(
  userId: string,
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED',
  verified?: boolean
): void {
  const existing = membershipRegistry.get(userId);
  if (existing) {
    existing.status = status;
    if (verified !== undefined) {
      existing.verified = verified;
    }
  }
}

export function removeMembership(userId: string): void {
  membershipRegistry.delete(userId);
}

export function getMembership(userId: string): TenantMembershipRecord | undefined {
  return membershipRegistry.get(userId);
}

export function resetAuthRegistriesForTesting(): void {
  tenantRegistry.clear();
  membershipRegistry.clear();
  seedDefaultTenants();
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
 * Verify active tenant & user membership invariant (Layer 1 Gate A).
 */
export function verifyActiveTenantMembership(decoded: any): { ok: true; membership: TenantMembershipRecord } | { ok: false; error: string } {
  const userId = typeof decoded?.userId === 'string' ? decoded.userId.trim() : '';
  const tenantId = typeof decoded?.tenantId === 'string' ? decoded.tenantId.trim() : '';

  if (!userId) {
    return { ok: false, error: "Access Denied: Token is missing mandatory userId claim" };
  }
  if (!tenantId) {
    return { ok: false, error: "Access Denied: Token is missing mandatory tenantId claim" };
  }

  const tenant = tenantRegistry.get(tenantId);
  if (!tenant || tenant.status !== 'ACTIVE') {
    return { ok: false, error: "Access Denied: Tenant is unrecognized or suspended" };
  }

  const membership = membershipRegistry.get(userId);
  if (!membership) {
    return { ok: false, error: "Access Denied: User does not hold a verified tenant membership" };
  }
  if (!membership.verified || membership.status !== 'ACTIVE') {
    return { ok: false, error: "Access Denied: User membership is unverified, suspended, or revoked" };
  }
  if (membership.tenantId !== tenantId) {
    return { ok: false, error: "Access Denied: Token tenantId does not match verified server membership" };
  }
  if (typeof decoded.role === 'string' && decoded.role.trim().toLowerCase() !== membership.role.trim().toLowerCase()) {
    return { ok: false, error: "Access Denied: Token role claim does not match authoritative server membership role" };
  }

  return { ok: true, membership };
}

/**
 * Middleware to verify JWT tokens from the Authorization header.
 * Enforces HS256 signature validation, active tenant status, and verified server-side membership.
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: "Access Denied: Missing Authorization Bearer Token" });
  }

  try {
    const secret = getJwtSecret();
    jwt.verify(token, secret, { algorithms: ['HS256'] }, (err: any, decoded: any) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({ error: "Access Denied: Token has expired" });
        }
        return res.status(403).json({ error: "Access Denied: Invalid token signature" });
      }
      if (!decoded || typeof decoded !== 'object' || typeof decoded.tenantId !== 'string' || decoded.tenantId.trim() === '') {
        return res.status(403).json({ error: "Access Denied: Token is missing mandatory tenantId claim" });
      }

      const membershipCheck = verifyActiveTenantMembership(decoded);
      if (!membershipCheck.ok) {
        return res.status(403).json({ error: membershipCheck.error });
      }

      // Bind authoritative server membership fields onto req.user
      req.user = {
        ...decoded,
        userId: membershipCheck.membership.userId,
        tenantId: membershipCheck.membership.tenantId,
        role: membershipCheck.membership.role
      };

      // Enter request context with strict server-verified tenant info
      requestContext.run({
        correlationId: (res.getHeader('x-correlation-id') as string) || '',
        tenantId: membershipCheck.membership.tenantId,
        actor: decoded.email || membershipCheck.membership.userId || 'authenticated-user'
      }, () => next());
    });
  } catch (err: any) {
    return res.status(500).json({ error: (err instanceof Error ? err.message : String(err)) });
  }
}

/**
 * Explicit middleware to enforce active verified membership if chained standalone.
 */
export function requireActiveMembership(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Access Denied: Authentication required" });
  }
  const check = verifyActiveTenantMembership(req.user);
  if (!check.ok) {
    return res.status(403).json({ error: check.error });
  }
  return next();
}

/**
 * Reject requests that pass a client-supplied tenantId in body, query, or params
 * differing from the server-verified authenticated tenantId.
 */
export function rejectClientTenantOverride(req: Request, res: Response, next: NextFunction) {
  const authTenantId = req.user?.tenantId;
  if (!authTenantId) {
    return res.status(403).json({ error: "Access Denied: Server-verified tenant context is required." });
  }
  const candidates = [
    req.body?.tenantId,
    req.query?.tenantId,
    req.params?.tenantId
  ];
  for (const candidate of candidates) {
    if (candidate !== undefined && candidate !== null && String(candidate).trim() !== '' && String(candidate).trim() !== authTenantId) {
      return res.status(403).json({
        error: "Access Denied: Client-supplied tenantId overrides are forbidden."
      });
    }
  }
  return next();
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

/**
 * Resource ownership and tenant boundary enforcement helper.
 * Resolves { tenantId, ownerUserId? } for the target resource; denies 403 on cross-tenant
 * or non-owner access (unless caller holds an explicit elevated admin/treasury role within the same tenant).
 */
export function requireResourceOwnership(
  resolveResource: (req: Request) => Promise<{ tenantId?: string; ownerUserId?: string } | null> | { tenantId?: string; ownerUserId?: string } | null,
  options: { allowElevatedTenantRoles?: string[] } = { allowElevatedTenantRoles: ['Administrator', 'TREASURY_ADMIN'] }
) {
  const elevated = new Set((options.allowElevatedTenantRoles || []).map(r => r.trim().toLowerCase()));
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      if (!user || !user.tenantId) {
        return res.status(401).json({ error: "Access Denied: Authentication required" });
      }
      const resource = await resolveResource(req);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      if (!resource.tenantId || resource.tenantId !== user.tenantId) {
        return res.status(403).json({ error: "Access Denied: Cross-tenant resource access forbidden." });
      }
      const userRole = typeof user.role === 'string' ? user.role.trim().toLowerCase() : '';
      if (resource.ownerUserId && resource.ownerUserId !== user.userId && !elevated.has(userRole)) {
        return res.status(403).json({ error: "Access Denied: Resource ownership required." });
      }
      return next();
    } catch (err: any) {
      return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  };
}
