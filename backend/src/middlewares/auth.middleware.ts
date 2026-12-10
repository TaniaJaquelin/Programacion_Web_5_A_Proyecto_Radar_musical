import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';

export type UserRole = 'artist' | 'listener';

export interface AuthenticatedUser {
  id: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtPayloadData {
  user?: number;
  id?: number;
  userId?: number;
  role?: UserRole;
}

export class AuthMiddleware {
  static authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ message: 'Authentication token is missing or invalid' });
        return;
      }

      const token = authHeader.split(' ')[1];
      const secret = String(process.env.JWT_SECRET);
      const decoded = jwt.verify(token, secret) as JwtPayloadData;

      const userId = Number(decoded.user ?? decoded.id ?? decoded.userId);
      if (!userId || Number.isNaN(userId)) {
        res.status(401).json({ message: 'Invalid token payload' });
        return;
      }

      if (decoded.role === 'artist' || decoded.role === 'listener') {
        req.user = { id: userId, role: decoded.role };
        next();
        return;
      }

      const user = await User.findByPk(userId, { attributes: ['id', 'role'] });
      if (!user) {
        res.status(401).json({ message: 'User not found' });
        return;
      }

      req.user = { id: user.id, role: user.role as UserRole };
      next();
    } catch {
      res.status(401).json({ message: 'Invalid or expired token' });
    }
  };

  static authorizeRoles = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({ message: 'Authentication required' });
        return;
      }

      if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({ message: 'Access denied: insufficient role permissions' });
        return;
      }

      next();
    };
  };
}