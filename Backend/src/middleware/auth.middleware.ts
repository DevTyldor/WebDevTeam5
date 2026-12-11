import type { Request, Response, NextFunction } from "express";
import type { UserResponseDto } from "../dtos/user.dto.js";
import jwt from "jsonwebtoken";


declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: string;
      };
    }
  }
}

function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET as string, (error, decoded) => {
    if (error) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = decoded as { id: number; role: string };
    next();
  });
}

function requireCommittee(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  if (req.user.role !== "committee") {
    return res.status(403).json({ message: "Committee access required" });
  }

  next();
}

export {
    authenticateToken,
    requireCommittee
}
