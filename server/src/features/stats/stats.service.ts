import { Role } from '@prisma/client';
import { prisma } from '../../prisma';

// Four cheap count() aggregates — no time-series/charting complexity (req #22
// just says "Statistics", these are the honest, defensible minimum).
export async function getSummary() {
  const [candidates, positions, cvs, likes] = await Promise.all([
    prisma.user.count({ where: { role: Role.CANDIDATE } }),
    prisma.position.count(),
    prisma.cV.count(),
    prisma.like.count(),
  ]);
  return { candidates, positions, cvs, likes };
}

// One grouped query, not one count-per-tag in a loop (req #37).
export async function getTagCloud(limit = 30) {
  const tags = await prisma.technologyTag.findMany({
    select: { id: true, name: true, _count: { select: { projects: true } } },
    orderBy: { projects: { _count: 'desc' } },
    take: limit,
  });
  return tags.map((tag) => ({ name: tag.name, count: tag._count.projects }));
}
