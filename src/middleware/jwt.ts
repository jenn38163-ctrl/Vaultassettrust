import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "./auth";

// Augment express request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export function verifyJWT(req: Request, res: Response, next: NextFunction) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] }) as any;
    if (!decoded || typeof decoded !== "object" || typeof decoded.tenantId !== "string" || decoded.tenantId.trim() === "") {
      return res.status(403).json({ error: "Access Denied: Missing tenantId claim" });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

