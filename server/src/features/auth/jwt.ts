import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

const TOKEN_TTL = '2h';
export const AUTH_COOKIE_NAME = 'token';

export function signAuthToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyAuthToken(token: string): { userId: string } {
  return jwt.verify(token, env.JWT_SECRET) as { userId: string };
}
