import { Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { evaluateRule } from '../../domain/accessRules/evaluateRule';
import { formatAttributeValue } from './formatAttributeValue';

export function listOwnCvs(candidateId: string) {
  return prisma.cV.findMany({
    where: { candidateId },
    include: { position: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createCv(candidateId: string, positionId: string) {
  const existing = await prisma.cV.findUnique({ where: { candidateId_positionId: { candidateId, positionId } } });
  if (existing) {
    throw new ApiError(409, 'A CV for this position already exists');
  }
  return prisma.cV.create({ data: { candidateId, positionId } });
}

export async function deleteOwnCv(id: string, candidateId: string) {
  const result = await prisma.cV.deleteMany({ where: { id, candidateId } });
  if (result.count === 0) {
    throw new ApiError(404, 'CV not found');
  }
}

// Admin bypass of the candidate-ownership check (req #8: edit/manage others' CVs).
export async function deleteCvAsAdmin(id: string) {
  const result = await prisma.cV.deleteMany({ where: { id } });
  if (result.count === 0) {
    throw new ApiError(404, 'CV not found');
  }
}

// The read-time projection at the heart of the app (req #15/#16/#17/#18/#29):
// nothing here is ever persisted, so every open reflects the candidate's
// current Profile/Attribute values, not whatever they were when the CV was created.
export async function generateCvView(cvId: string) {
  const cv = await prisma.cV.findUniqueOrThrow({ where: { id: cvId } });

  const [position, profile, positionAttributes] = await Promise.all([
    prisma.position.findUniqueOrThrow({ where: { id: cv.positionId } }),
    prisma.profile.findUniqueOrThrow({ where: { userId: cv.candidateId } }),
    prisma.positionAttribute.findMany({
      where: { positionId: cv.positionId },
      include: { attribute: { include: { dropdownOptions: true } } },
    }),
  ]);

  const attributeIds = positionAttributes.map((pa) => pa.attributeId);

  // One query for every value this position needs — never one query per attribute (req #37).
  const values = await prisma.profileAttributeValue.findMany({
    where: { candidateId: cv.candidateId, attributeId: { in: attributeIds } },
  });
  const valueByAttributeId = new Map(values.map((value) => [value.attributeId, value]));

  // Access rules are advisory (req #14): they never block CV creation, they just
  // annotate each attribute with pass/fail so a recruiter can see fit at a glance.
  const attributes = positionAttributes.map((pa) => {
    const value = valueByAttributeId.get(pa.attributeId) ?? null;
    const ruleResult = pa.operator
      ? evaluateRule(pa.attribute.type, pa.operator, pa.compareValue ?? '', value)
        ? ('PASS' as const)
        : ('FAIL' as const)
      : null;
    return {
      attributeId: pa.attributeId,
      name: pa.attribute.name,
      type: pa.attribute.type,
      value: formatAttributeValue(pa.attribute.type, value),
      missing: value === null,
      ruleResult,
    };
  });
  const qualifies = attributes.every((attribute) => attribute.ruleResult !== 'FAIL');

  const projects = await prisma.project.findMany({
    where: {
      candidateId: cv.candidateId,
      ...(position.requiredTagIds.length ? { tags: { some: { tagId: { in: position.requiredTagIds } } } } : {}),
    },
    include: { tags: { include: { tag: true } } },
    orderBy: { startDate: 'desc' },
    take: position.maxProjects,
  });

  return {
    cvId: cv.id,
    status: cv.status,
    positionId: position.id,
    positionTitle: position.title,
    candidateName: `${profile.firstName} ${profile.lastName}`,
    candidateLocation: profile.location,
    candidatePhotoUrl: profile.photoUrl,
    attributes,
    qualifies,
    projects,
  };
}

export async function getOwnCvOrThrow(cvId: string, candidateId: string) {
  const cv = await prisma.cV.findFirst({ where: { id: cvId, candidateId } });
  if (!cv) {
    throw new ApiError(404, 'CV not found');
  }
  return cv;
}

// Candidates may only open their own CV; Recruiters/Admins may open any CV but
// strictly read-only (req #19) — there is no update path for either role here.
export async function getCvForViewer(cvId: string, viewer: { id: string; role: Role }) {
  const cv =
    viewer.role === Role.CANDIDATE
      ? await prisma.cV.findFirst({ where: { id: cvId, candidateId: viewer.id } })
      : await prisma.cV.findUnique({ where: { id: cvId } });

  if (!cv) {
    throw new ApiError(404, 'CV not found');
  }
  return cv;
}

export function listCvsForPosition(positionId: string) {
  return prisma.cV.findMany({
    where: { positionId },
    select: {
      id: true,
      candidateId: true,
      positionId: true,
      status: true,
      createdAt: true,
      version: true,
      // Never select passwordHash/providerId etc. here — this DTO goes straight
      // to a Recruiter's browser, so only the display fields are selected at all.
      candidate: { select: { id: true, profile: { select: { firstName: true, lastName: true } } } },
      likes: { select: { recruiterId: true } },
    },
    orderBy: { createdAt: 'desc' },
    // Defensive bound (req #36) — a single position's applicant table has no
    // pagination UI yet, this just prevents an unbounded read on a very popular posting.
    take: 200,
  });
}
