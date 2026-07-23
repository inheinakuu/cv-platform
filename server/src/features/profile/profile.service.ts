import { prisma } from '../../prisma';
import { updateWithVersion } from '../../shared/optimisticUpdate';

export function getProfile(userId: string) {
  return prisma.profile.findUniqueOrThrow({ where: { userId } });
}

interface UpdateProfileInput {
  userId: string;
  expectedVersion: number;
  firstName: string;
  lastName: string;
  location?: string;
  photoUrl?: string;
}

export async function updateProfile(input: UpdateProfileInput) {
  await updateWithVersion(
    prisma.profile,
    { userId: input.userId },
    input.expectedVersion,
    {
      firstName: input.firstName,
      lastName: input.lastName,
      location: input.location,
      photoUrl: input.photoUrl,
    },
  );
}
