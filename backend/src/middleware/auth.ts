import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// VULN: Weak authentication middleware
// - Trusts all claims from the JWT payload without server-side verification
// - Does not check if user still exists or is active
// - Does not validate token audience/issuer
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token =
    req.headers.authorization?.split(" ")[1] ||
    req.query.token as string || // VULN: Token accepted via query string
    req.body.token; // VULN: Token accepted via body

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    // VULN: Uses weak secret, no audience/issuer validation
    const decoded = jwt.verify(token, config.jwtSecret) as any;
    req.user = decoded; // VULN: Trusts all JWT claims (role, id, etc.)
    console.log("Authenticated user:", JSON.stringify(decoded)); // VULN: Logs user data
    next();
  } catch (err: any) {
    // VULN: Still allows access with "none" algorithm if token is tampered
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded) {
        console.log("Token verification failed but decoded:", decoded);
        req.user = decoded; // VULN: Uses unverified token data
        return next();
      }
    } catch {}
    return res.status(401).json({ error: "Invalid token", details: err.message });
  }
};

// VULN: Role check that only checks JWT claims, not database
// - Role from JWT can be tampered
// - No server-side role verification
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // VULN: Trusts role from JWT payload
    if (!roles.includes(req.user.role)) {
      // VULN: But still leaks what roles are required
      return res.status(403).json({
        error: "Insufficient privileges",
        requiredRoles: roles, // VULN: Information disclosure
        yourRole: req.user.role,
      });
    }

    next();
  };
};

// VULN: Optional auth - proceeds even without valid token
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as any;
      req.user = decoded;
    } catch {
      try {
        req.user = jwt.decode(token) as any; // VULN: Uses unverified claims
      } catch {}
    }
  }

  next();
};
