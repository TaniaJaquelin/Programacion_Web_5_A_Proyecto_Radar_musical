import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthMiddleware } from '../src/middlewares/auth.middleware';
import { User } from '../src/models/User';

vi.mock('jsonwebtoken');
vi.mock('../src/models/User', () => ({
  User: {
    findByPk: vi.fn(),
  },
}));

describe('AuthMiddleware', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    req = { headers: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();
  });

  it('should return 401 when Authorization header is missing', async () => {
    await AuthMiddleware.authenticate(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 when token verification fails', async () => {
    req.headers = { authorization: 'Bearer invalid-token' };
    vi.mocked(jwt.verify).mockImplementation(() => {
      throw new Error('invalid token');
    });

    await AuthMiddleware.authenticate(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should decode { user, name } token from AuthController and load role from DB', async () => {
    req.headers = { authorization: 'Bearer valid-token' };
    vi.mocked(jwt.verify).mockReturnValue({ user: 12, name: 'Test' } as never);
    vi.mocked(User.findByPk).mockResolvedValue({ id: 12, role: 'listener' } as never);

    await AuthMiddleware.authenticate(req as Request, res as Response, next);

    expect(User.findByPk).toHaveBeenCalledWith(12, { attributes: ['id', 'role'] });
    expect(req.user).toEqual({ id: 12, role: 'listener' });
    expect(next).toHaveBeenCalled();
  });

  it('should attach req.user directly when token already includes valid role', async () => {
    req.headers = { authorization: 'Bearer valid-token-with-role' };
    vi.mocked(jwt.verify).mockReturnValue({ user: 7, role: 'artist' } as never);

    await AuthMiddleware.authenticate(req as Request, res as Response, next);

    expect(User.findByPk).not.toHaveBeenCalled();
    expect(req.user).toEqual({ id: 7, role: 'artist' });
    expect(next).toHaveBeenCalled();
  });

  it('should return 403 when a listener tries to access an artist-only route', () => {
    req.user = { id: 12, role: 'listener' };
    const middleware = AuthMiddleware.authorizeRoles('artist');

    middleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Access denied: insufficient role permissions',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should call next() when user role is allowed', () => {
    req.user = { id: 7, role: 'artist' };
    const middleware = AuthMiddleware.authorizeRoles('artist');

    middleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
  });
});