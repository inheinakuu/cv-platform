import { prisma } from '../../prisma';
import { PageParams } from '../../shared/pagination';

const positionInclude = { attributes: { include: { attribute: true } } } as const;

export function listPositions(page: PageParams) {
  return prisma.position.findMany({
    include: positionInclude,
    orderBy: { createdAt: 'desc' },
    ...page,
  });
}

export function getPosition(id: string) {
  return prisma.position.findUniqueOrThrow({ where: { id }, include: positionInclude });
}

interface CreatePositionInput {
  title: string;
  description: string;
  createdById: string;
}

export function createPosition(input: CreatePositionInput) {
  return prisma.position.create({ data: input, include: positionInclude });
}

// Replaces the full attribute set for a position — simplest correct approach for
// a list this small, and access-rule operators land on these rows in Phase 3.
export async function setPositionAttributes(positionId: string, attributeIds: string[]) {
  await prisma.$transaction([
    prisma.positionAttribute.deleteMany({ where: { positionId } }),
    prisma.positionAttribute.createMany({
      data: attributeIds.map((attributeId) => ({ positionId, attributeId })),
    }),
  ]);
}
