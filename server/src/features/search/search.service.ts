import { CvStatus } from '@prisma/client';
import { prisma } from '../../prisma';
import { computeQualifies } from '../../domain/accessRules/computeQualification';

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
  const candidates = await prisma.cV.findMany({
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
  if (candidates.length === 0) return [];

  // One batched fetch of profiles/values across every (candidate, position)
  // pair in this result set — never one qualification query per row (req #37).
  const candidateIds = [...new Set(candidates.map((cv) => cv.candidateId))];
  const attributeIds = [...new Set(candidates.flatMap((cv) => cv.position.attributes.map((pa) => pa.attributeId)))];
  const [profiles, values] = await Promise.all([
    prisma.profile.findMany({ where: { userId: { in: candidateIds } } }),
    prisma.profileAttributeValue.findMany({ where: { candidateId: { in: candidateIds }, attributeId: { in: attributeIds } } }),
  ]);
  const profileByUserId = new Map(profiles.map((profile) => [profile.userId, profile]));
  const valuesByCandidateId = new Map<string, typeof values>();
  for (const value of values) {
    const list = valuesByCandidateId.get(value.candidateId) ?? [];
    list.push(value);
    valuesByCandidateId.set(value.candidateId, list);
  }

  return candidates
    .filter((cv) => {
      const pavByAttributeId = new Map((valuesByCandidateId.get(cv.candidateId) ?? []).map((v) => [v.attributeId, v]));
      return computeQualifies(cv.position.attributes, profileByUserId.get(cv.candidateId) ?? null, pavByAttributeId);
    })
    .map((cv) => ({
      id: cv.id,
      positionId: cv.position.id,
      positionTitle: cv.position.title,
      candidateName: cv.candidate.profile ? `${cv.candidate.profile.firstName} ${cv.candidate.profile.lastName}` : '',
      likeCount: cv._count.likes,
    }));
}
