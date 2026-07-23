import { prisma } from '../../prisma';

// Discussion reads are public (req #4), so the author relation must never
// select passwordHash/providerId etc. — only what's safe to show a guest.
// `role` lets the client decide whether to link the name to the candidate
// public-profile view (req: only makes sense for Candidate authors).
const authorSelect = {
  author: { select: { id: true, role: true, profile: { select: { firstName: true, lastName: true } } } },
} as const;

// `after` is a createdAt timestamp, not the message id — ids are random UUIDs
// (see schema), so comparing them wouldn't reflect insertion order at all.
// This lets the client poll for only what's new after its last-seen message.
export function listMessages(positionId: string, after?: Date) {
  return prisma.discussionMessage.findMany({
    where: {
      positionId,
      ...(after ? { createdAt: { gt: after } } : {}),
    },
    include: authorSelect,
    orderBy: { createdAt: 'asc' },
    take: 200,
  });
}

export function postMessage(positionId: string, authorId: string, body: string) {
  return prisma.discussionMessage.create({
    data: { positionId, authorId, body },
    include: authorSelect,
  });
}
