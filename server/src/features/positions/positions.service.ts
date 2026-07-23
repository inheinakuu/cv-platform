import { AccessOperator, CvStatus } from '@prisma/client';
import { prisma } from '../../prisma';
import { PageParams } from '../../shared/pagination';
import { ApiError } from '../../shared/ApiError';
import { updateWithVersion } from '../../shared/optimisticUpdate';
import { isOperatorAllowed } from '../../domain/accessRules/allowedOperators';

const positionInclude = { attributes: { include: { attribute: true } } } as const;

interface ListPositionsParams {
  tagId?: string;
}

export function listPositions(page: PageParams, params: ListPositionsParams = {}) {
  return prisma.position.findMany({
    where: params.tagId ? { requiredTagIds: { has: params.tagId } } : undefined,
    include: positionInclude,
    orderBy: { createdAt: 'desc' },
    ...page,
  });
}

export function getPosition(id: string) {
  return prisma.position.findUniqueOrThrow({ where: { id }, include: positionInclude });
}

// Home page (req #22), visible to guests — small, fixed-size reads, no pagination needed.
// "Most recently created or updated" — updatedAt already covers a freshly
// created row too (it's set to the same instant as createdAt on insert).
export function getLatestPositions(limit = 5) {
  return prisma.position.findMany({ orderBy: { updatedAt: 'desc' }, take: limit });
}

// "Popular" = top 5 by number of SUBMITTED CVs (req #22) — Prisma's relation
// _count in orderBy can't be filtered by status, so this fetches every
// position's submitted-CV count in one query and sorts in memory instead of
// issuing one filtered count query per position (req #37).
export async function getPopularPositions(limit = 5) {
  const positions = await prisma.position.findMany({
    include: { _count: { select: { cvs: { where: { status: CvStatus.SUBMITTED } } } } },
  });
  return positions
    .sort((a, b) => b._count.cvs - a._count.cvs)
    .slice(0, limit)
    .map(({ _count, ...position }) => position);
}

interface CreatePositionInput {
  title: string;
  description: string;
  createdById: string;
}

export function createPosition(input: CreatePositionInput) {
  return prisma.position.create({ data: input, include: positionInclude });
}

export interface PositionAttributeRuleInput {
  attributeId: string;
  operator?: AccessOperator;
  compareValue?: string;
}

// Replaces the full attribute set for a position — simplest correct approach for
// a list this small. Each row optionally carries an access rule (operator +
// compareValue); the operator must be valid for that attribute's type.
export async function setPositionAttributes(positionId: string, rules: PositionAttributeRuleInput[]) {
  const attributeIds = rules.map((rule) => rule.attributeId);
  const attributes = await prisma.attribute.findMany({ where: { id: { in: attributeIds } } });
  const typeById = new Map(attributes.map((attribute) => [attribute.id, attribute.type]));

  for (const rule of rules) {
    if (!rule.operator) continue;
    const type = typeById.get(rule.attributeId);
    if (!type || !isOperatorAllowed(type, rule.operator)) {
      throw new ApiError(400, `Operator ${rule.operator} is not valid for this attribute's type`);
    }
  }

  await prisma.$transaction([
    prisma.positionAttribute.deleteMany({ where: { positionId } }),
    prisma.positionAttribute.createMany({
      data: rules.map((rule) => ({
        positionId,
        attributeId: rule.attributeId,
        operator: rule.operator,
        compareValue: rule.compareValue,
      })),
    }),
  ]);
}

interface UpdatePositionInput {
  id: string;
  expectedVersion: number;
  title?: string;
  description?: string;
  maxProjects?: number;
  requiredTagIds?: string[];
}

export async function updatePosition(input: UpdatePositionInput) {
  const { id, expectedVersion, ...data } = input;
  await updateWithVersion(prisma.position, { id }, expectedVersion, data);
}

export function deletePosition(id: string) {
  return prisma.position.delete({ where: { id } });
}

// Copies title/description/maxProjects/requiredTagIds and the attribute+rule
// set onto a brand-new Position. Deliberately does NOT copy CVs or discussion
// messages — those belong to the original posting, not the duplicate.
export async function copyPosition(id: string, createdById: string) {
  const original = await prisma.position.findUniqueOrThrow({ where: { id }, include: positionInclude });

  return prisma.position.create({
    data: {
      title: `${original.title} (copy)`,
      description: original.description,
      maxProjects: original.maxProjects,
      requiredTagIds: original.requiredTagIds,
      createdById,
      attributes: {
        create: original.attributes.map((positionAttribute) => ({
          attributeId: positionAttribute.attributeId,
          operator: positionAttribute.operator,
          compareValue: positionAttribute.compareValue,
        })),
      },
    },
    include: positionInclude,
  });
}
