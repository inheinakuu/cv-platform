import { CvStatus } from '@prisma/client';
import { prisma } from '../../prisma';
import { filterQualifying } from '../../shared/filterQualifying';

interface PositionSearchHit {
  id: string;
  title: string;
  description: string;
}

// $queryRaw's tagged template binds ${query} as a real parameter, not string
// concatenation — safe from injection despite being raw SQL.
export function searchPositions(query: string, limit = 20) {
  return prisma.$queryRaw<PositionSearchHit[]>`
    SELECT id, title, description
    FROM "Position"
    WHERE "searchVector" @@ plainto_tsquery('english', ${query})
    ORDER BY ts_rank("searchVector", plainto_tsquery('english', ${query})) DESC
    LIMIT ${limit}
  `;
}

// Recruiters/Admins also search candidates by name — too short/small a field
// for full-text search, a simple case-insensitive substring match is enough.
export function searchCandidates(query: string, limit = 20) {
  return prisma.profile.findMany({
    where: {
      user: { role: 'CANDIDATE' },
      OR: [{ firstName: { contains: query, mode: 'insensitive' } }, { lastName: { contains: query, mode: 'insensitive' } }],
    },
    take: limit,
  });
}

// Recruiters/Admins can also reach CVs directly from search (req: "View
// candidate CVs... using full-text search, accessing CVs through the
// position, or through the personal pages"), matched by candidate name or
// position title. Only published CVs the candidate still qualifies for are
// eligible — same visibility rule as the position's applicant list.
export async function searchCvs(query: string, limit = 20) {
  const cvs = await prisma.cV.findMany({
    where: {
      status: CvStatus.SUBMITTED,
      OR: [
        { candidate: { profile: { firstName: { contains: query, mode: 'insensitive' } } } },
        { candidate: { profile: { lastName: { contains: query, mode: 'insensitive' } } } },
        { position: { title: { contains: query, mode: 'insensitive' } } },
      ],
    },
    select: {
      id: true,
      candidateId: true,
      position: { select: { id: true, title: true, attributes: { include: { attribute: true } } } },
      candidate: { select: { profile: { select: { firstName: true, lastName: true } } } },
      _count: { select: { likes: true } },
    },
    take: limit,
  });

  const qualifying = await filterQualifying(cvs.map((cv) => ({ ...cv, positionAttributes: cv.position.attributes })));

  return qualifying.map((cv) => ({
    id: cv.id,
    positionId: cv.position.id,
    positionTitle: cv.position.title,
    candidateName: cv.candidate.profile ? `${cv.candidate.profile.firstName} ${cv.candidate.profile.lastName}` : '',
    likeCount: cv._count.likes,
  }));
}
