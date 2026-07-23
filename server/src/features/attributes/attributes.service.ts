import { AttributeType } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { updateWithVersion } from '../../shared/optimisticUpdate';

interface ListAttributesParams {
  prefix?: string;
  categoryId?: string;
  recentlyUsedByUserId?: string;
}

const RECENTLY_USED_LIMIT = 10;

export async function listAttributes(params: ListAttributesParams) {
  if (params.recentlyUsedByUserId) {
    const recentValues = await prisma.profileAttributeValue.findMany({
      where: { candidateId: params.recentlyUsedByUserId },
      orderBy: { updatedAt: 'desc' },
      take: RECENTLY_USED_LIMIT,
      include: { attribute: { include: { category: true, dropdownOptions: true } } },
    });
    return recentValues.map((value) => value.attribute);
  }

  return prisma.attribute.findMany({
    where: {
      ...(params.prefix ? { name: { startsWith: params.prefix, mode: 'insensitive' } } : {}),
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
    },
    include: { category: true, dropdownOptions: true },
    orderBy: { name: 'asc' },
    // The Attribute Library has no pagination UI (it's meant to stay a small,
    // curated set, req #11/#12) — this cap is just a defensive bound (req #36).
    take: 200,
  });
}

interface CreateAttributeInput {
  name: string;
  description?: string;
  type: AttributeType;
  categoryId: string;
  dropdownOptions?: string[];
  createdById: string;
}

export async function createAttribute(input: CreateAttributeInput) {
  const existing = await prisma.attribute.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new ApiError(409, 'An attribute with this name already exists');
  }

  return prisma.attribute.create({
    data: {
      name: input.name,
      description: input.description,
      type: input.type,
      categoryId: input.categoryId,
      createdById: input.createdById,
      dropdownOptions: input.dropdownOptions
        ? { create: input.dropdownOptions.map((label) => ({ label })) }
        : undefined,
    },
    include: { category: true, dropdownOptions: true },
  });
}

interface UpdateAttributeInput {
  id: string;
  expectedVersion: number;
  name?: string;
  description?: string;
  categoryId?: string;
}

export async function updateAttribute(input: UpdateAttributeInput) {
  await updateWithVersion(
    prisma.attribute,
    { id: input.id },
    input.expectedVersion,
    { name: input.name, description: input.description, categoryId: input.categoryId },
  );
}

export async function deleteAttribute(id: string) {
  const attribute = await prisma.attribute.findUniqueOrThrow({ where: { id } });
  // Me-section fields are built on the same Attribute engine (so they can be
  // added to a Position template) but must always exist — req: "these
  // attributes... cannot be removed by Recruiters." Not even Admins get a
  // bypass here: deleting one would break every candidate's Me section and
  // every CV/position that references it.
  if (attribute.isBuiltIn) {
    throw new ApiError(400, 'This is a built-in attribute and cannot be deleted');
  }
  // Cascade delete removes ProfileAttributeValue/PositionAttribute rows for this attribute (req #38).
  await prisma.attribute.delete({ where: { id } });
}
