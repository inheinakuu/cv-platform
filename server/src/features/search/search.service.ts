import { prisma } from '../../prisma';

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
