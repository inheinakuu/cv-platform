import bcrypt from 'bcrypt';
import { AuthProvider, User } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';

const SALT_ROUNDS = 10;

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export async function registerLocalUser(input: RegisterInput): Promise<User> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  return prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      provider: AuthProvider.LOCAL,
      profile: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
        },
      },
    },
  });
}

export async function verifyLocalLogin(email: string, password: string): Promise<User> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.blocked) {
    throw new ApiError(403, 'This account has been blocked');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return user;
}

interface OAuthProfileInput {
  provider: 'GOOGLE' | 'GITHUB';
  providerId: string;
  email: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
}

export async function findOrCreateOAuthUser(input: OAuthProfileInput): Promise<User> {
  const existing = await prisma.user.findUnique({
    where: { provider_providerId: { provider: input.provider, providerId: input.providerId } },
  });
  if (existing) return existing;

  return prisma.user.create({
    data: {
      email: input.email,
      provider: input.provider,
      providerId: input.providerId,
      profile: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
          photoUrl: input.photoUrl,
        },
      },
    },
  });
}
