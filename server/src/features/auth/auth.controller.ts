import { Request, Response } from 'express';
import { z } from 'zod';
import { User } from '@prisma/client';
import { env } from '../../config/env';
import { registerLocalUser, verifyLocalLogin } from './auth.service';
import { AUTH_COOKIE_NAME, signAuthToken } from './jwt';
import { prisma } from '../../prisma';

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 2 * 60 * 60 * 1000,
};

function issueSession(res: Response, user: User) {
  const token = signAuthToken(user.id);
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
}

function toPublicUser(user: User) {
  return { id: user.id, email: user.email, role: user.role };
}

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const user = await registerLocalUser(input);
  issueSession(res, user);
  res.status(201).json(toPublicUser(user));
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const user = await verifyLocalLogin(input.email, input.password);
  issueSession(res, user);
  res.json(toPublicUser(user));
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.status(204).end();
}

export async function me(req: Request, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const profile = await prisma.profile.findUnique({ where: { userId: req.user.id } });
  res.json({ ...toPublicUser(req.user), profile });
}

// Shared by the Google/GitHub OAuth callback routes: Passport has already
// resolved req.user via findOrCreateOAuthUser, we just issue our own JWT cookie.
// In production the client is served from this same origin, so a relative
// redirect avoids depending on this service knowing its own public URL.
export function oauthCallback(req: Request, res: Response) {
  issueSession(res, req.user as User);
  res.redirect(env.NODE_ENV === 'production' ? '/' : env.CLIENT_URL);
}
