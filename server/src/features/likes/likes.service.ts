import { prisma } from '../../prisma';

export async function getLikeStatus(cvId: string, recruiterId: string) {
  const [likeCount, myLike] = await Promise.all([
    prisma.like.count({ where: { cvId } }),
    prisma.like.findUnique({ where: { recruiterId_cvId: { recruiterId, cvId } } }),
  ]);
  return { likeCount, likedByMe: myLike !== null };
}

// Idempotent: liking an already-liked CV is a no-op rather than a duplicate-key error.
export async function like(cvId: string, recruiterId: string) {
  await prisma.like.upsert({
    where: { recruiterId_cvId: { recruiterId, cvId } },
    create: { recruiterId, cvId },
    update: {},
  });
}

export async function unlike(cvId: string, recruiterId: string) {
  await prisma.like.deleteMany({ where: { recruiterId, cvId } });
}
