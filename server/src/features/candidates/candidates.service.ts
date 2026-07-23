import { CvStatus, Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { computeQualifies } from '../../domain/accessRules/computeQualification';

// The read-only "personal page" Recruiters reach from a Discussion author's
// name or from search (req: "the author name links to the user's public
// profile view") — deliberately limited to display fields, not the full
// editable Profile that only the owner and Admins may see.
export async function getPublicProfile(candidateId: string) {
  const user = await prisma.user.findUnique({
    where: { id: candidateId },
    select: { role: true, profile: { select: { firstName: true, lastName: true, location: true, photoUrl: true } } },
  });
  if (!user || user.role !== Role.CANDIDATE || !user.profile) {
    throw new ApiError(404, 'Candidate not found');
  }
  return user.profile;
}

export async function listPublicCvs(candidateId: string) {
  const cvs = await prisma.cV.findMany({
    where: { candidateId, status: CvStatus.SUBMITTED },
    select: {
      id: true,
      createdAt: true,
      position: { select: { id: true, title: true, attributes: { include: { attribute: true } } } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  if (cvs.length === 0) return [];

  const profile = await prisma.profile.findUnique({ where: { userId: candidateId } });
  const attributeIds = [...new Set(cvs.flatMap((cv) => cv.position.attributes.map((pa) => pa.attributeId)))];
  const values = await prisma.profileAttributeValue.findMany({
    where: { candidateId, attributeId: { in: attributeIds } },
  });
  const pavByAttributeId = new Map(values.map((value) => [value.attributeId, value]));

  return cvs
    .filter((cv) => computeQualifies(cv.position.attributes, profile, pavByAttributeId))
    .map((cv) => ({ id: cv.id, positionId: cv.position.id, positionTitle: cv.position.title, createdAt: cv.createdAt }));
}
