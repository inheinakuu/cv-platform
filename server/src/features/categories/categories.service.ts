import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';

export function listCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } });
}

export async function createCategory(name: string) {
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    throw new ApiError(409, 'A category with this name already exists');
  }
  return prisma.category.create({ data: { name } });
}
