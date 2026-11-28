import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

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
    req.user = jwt.verify(token, process.env.JWT_SECRET || "default_secret");
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}
