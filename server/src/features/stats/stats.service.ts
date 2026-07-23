import { CvStatus, Role } from '@prisma/client';
import { prisma } from '../../prisma';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Matches the spec's exact list: CVs created in the last 24h, total positions,
// total candidates, total recruiters, total submitted CVs — five cheap
// count() aggregates, no time-series/charting complexity.
export async function getSummary() {
  const since24h = new Date(Date.now() - ONE_DAY_MS);

  const [candidates, recruiters, positions, submittedCvs, cvsLast24h] = await Promise.all([
    prisma.user.count({ where: { role: Role.CANDIDATE } }),
    prisma.user.count({ where: { role: Role.RECRUITER } }),
    prisma.position.count(),
    prisma.cV.count({ where: { status: CvStatus.SUBMITTED } }),
    prisma.cV.count({ where: { createdAt: { gte: since24h } } }),
  ]);

  return { candidates, recruiters, positions, submittedCvs, cvsLast24h };
}

// One grouped query, not one count-per-tag in a loop (req #37).
export async function getTagCloud(limit = 30) {
  const tags = await prisma.technologyTag.findMany({
    select: { id: true, name: true, _count: { select: { projects: true } } },
    orderBy: { projects: { _count: 'desc' } },
    take: limit,
  });
  return tags.map((tag) => ({ id: tag.id, name: tag.name, count: tag._count.projects }));
}
