import { Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { PageParams } from '../../shared/pagination';
import { ApiError } from '../../shared/ApiError';

// Never select passwordHash/providerId here — this DTO goes straight to the
// Admin's browser as a plain list, no reason for it to carry auth secrets.
const userListSelect = {
  id: true,
  email: true,
  role: true,
  blocked: true,
  createdAt: true,
  profile: { select: { firstName: true, lastName: true } },
} as const;

export function listUsers(page: PageParams) {
  return prisma.user.findMany({
    select: userListSelect,
    orderBy: { createdAt: 'desc' },
    ...page,
  });
}

export async function setRole(id: string, role: Role, requestingAdminId: string) {
  if (id === requestingAdminId && role !== Role.ADMIN) {
    throw new ApiError(400, 'You cannot remove your own admin role');
  }
  return prisma.user.update({ where: { id }, data: { role }, select: userListSelect });
}

export async function setBlocked(id: string, blocked: boolean, requestingAdminId: string) {
  if (id === requestingAdminId && blocked) {
    throw new ApiError(400, 'You cannot block your own account');
  }
  return prisma.user.update({ where: { id }, data: { blocked }, select: userListSelect });
}

export async function deleteUser(id: string, requestingAdminId: string) {
  if (id === requestingAdminId) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  // Cascades to Profile/ProfileAttributeValue/Project/CV/Like/DiscussionMessage;
  // SetNull on Attribute/Position.createdById (see schema) — deleting the
  // creator never deletes the shared entities they made (req #38).
  await prisma.user.delete({ where: { id } });
}
