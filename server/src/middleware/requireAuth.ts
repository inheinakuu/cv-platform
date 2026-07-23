import { NextFunction, Request, Response } from 'express';
import { prisma } from '../prisma';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../features/auth/jwt';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  try {
    const { userId } = verifyAuthToken(token);
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user || user.blocked) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

// Populates req.user when a valid session exists, but never blocks the request —
// used by routes visible to guests that behave differently when logged in (e.g. positions list).
export async function attachUserIfPresent(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    next();
    return;
  }

  try {
    const { userId } = verifyAuthToken(token);
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && !user.blocked) {
      req.user = user;
    }
  } catch {
    // ignore invalid token, treat as guest
  }
  next();
}
