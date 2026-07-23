import { prisma } from '../../prisma';

export function searchTags(prefix?: string) {
  return prisma.technologyTag.findMany({
    where: prefix ? { name: { startsWith: prefix, mode: 'insensitive' } } : undefined,
    orderBy: { name: 'asc' },
    take: 20,
  });
}

// Used by Project create/update: each tag name either matches an existing
// TechnologyTag or becomes a new one (req #41 tag input allows free typing).
export async function findOrCreateTags(names: string[]) {
  const uniqueNames = [...new Set(names.map((name) => name.trim()).filter(Boolean))];
  if (uniqueNames.length === 0) return [];

  const existing = await prisma.technologyTag.findMany({ where: { name: { in: uniqueNames } } });
  const existingNames = new Set(existing.map((tag) => tag.name));
  const missingNames = uniqueNames.filter((name) => !existingNames.has(name));

  const created = await Promise.all(
    missingNames.map((name) => prisma.technologyTag.create({ data: { name } })),
  );

  return [...existing, ...created];
}
