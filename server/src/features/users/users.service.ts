import { Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { PageParams } from '../../shared/pagination';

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

// No self-action guard here on purpose: the spec explicitly states an Admin
// may remove their own Administrator role, and "Administrators have
// unrestricted access" — adding an unrequested safety rail would just be
// something to defend that isn't in the requirements.
export async function setRole(id: string, role: Role) {
  return prisma.user.update({ where: { id }, data: { role }, select: userListSelect });
}

export async function setBlocked(id: string, blocked: boolean) {
  return prisma.user.update({ where: { id }, data: { blocked }, select: userListSelect });
}

export async function deleteUser(id: string) {
  // Cascades to Profile/ProfileAttributeValue/Project/CV/Like/DiscussionMessage;
  // SetNull on Attribute/Position.createdById (see schema) — deleting the
  // creator never deletes the shared entities they made (req #38).
  await prisma.user.delete({ where: { id } });
}
