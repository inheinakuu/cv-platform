import { CvStatus, Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { evaluateRule } from '../../domain/accessRules/evaluateRule';
import { computeQualifies } from '../../domain/accessRules/computeQualification';
import { resolveAttributeValue, resolveAttributeVersion } from '../../domain/attributeValues/resolveAttributeValue';
import { formatAttributeValue } from './formatAttributeValue';

const positionAttributeInclude = { attribute: { include: { dropdownOptions: true } } } as const;

// Shared by createCv (access gate), getCvForViewer (hide from staff), and the
// list endpoints — one place that knows how to fetch what computeQualifies needs.
async function fetchQualificationContext(candidateId: string, positionId: string) {
  const [profile, positionAttributes] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: candidateId } }),
    prisma.positionAttribute.findMany({ where: { positionId }, include: positionAttributeInclude }),
  ]);
  const attributeIds = positionAttributes.map((pa) => pa.attributeId);
  const values = await prisma.profileAttributeValue.findMany({
    where: { candidateId, attributeId: { in: attributeIds } },
  });
  const pavByAttributeId = new Map(values.map((value) => [value.attributeId, value]));
  return { profile, positionAttributes, pavByAttributeId };
}

async function candidateQualifies(candidateId: string, positionId: string): Promise<boolean> {
  const { profile, positionAttributes, pavByAttributeId } = await fetchQualificationContext(candidateId, positionId);
  return computeQualifies(positionAttributes, profile, pavByAttributeId);
}

export async function listOwnCvs(candidateId: string) {
  const cvs = await prisma.cV.findMany({
    where: { candidateId },
    include: {
      position: { include: { attributes: { include: positionAttributeInclude } } },
    },
    orderBy: { createdAt: 'desc' },
  });

  // One profile + one batched PAV fetch for every position referenced, then
  // filter in-memory — never one qualification query per CV row (req #37).
  const profile = await prisma.profile.findUnique({ where: { userId: candidateId } });
  const allAttributeIds = [...new Set(cvs.flatMap((cv) => cv.position.attributes.map((pa) => pa.attributeId)))];
  const values = await prisma.profileAttributeValue.findMany({
    where: { candidateId, attributeId: { in: allAttributeIds } },
  });
  const pavByAttributeId = new Map(values.map((value) => [value.attributeId, value]));

  return cvs
    .filter((cv) => computeQualifies(cv.position.attributes, profile, pavByAttributeId))
    .map(({ position, ...cv }) => ({ ...cv, position: stripAttributes(position) }));
}

function stripAttributes<T extends { attributes: unknown }>(position: T) {
  const { attributes: _attributes, ...rest } = position;
  return rest;
}

export async function createCv(candidateId: string, positionId: string) {
  const existing = await prisma.cV.findUnique({ where: { candidateId_positionId: { candidateId, positionId } } });
  if (existing) {
    throw new ApiError(409, 'A CV for this position already exists');
  }

  // Req: "Candidates may create CVs only for positions they are authorized to
  // access" — a position with no access rules at all is implicitly public.
  const qualifies = await candidateQualifies(candidateId, positionId);
  if (!qualifies) {
    throw new ApiError(403, 'You do not meet the access requirements for this position');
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

  const { profile, positionAttributes, pavByAttributeId } = await fetchQualificationContext(
    cv.candidateId,
    cv.positionId,
  );
  const position = await prisma.position.findUniqueOrThrow({ where: { id: cv.positionId } });

  // Access rules annotate each attribute with pass/fail for a recruiter's badge
  // (req #14 advisory display) — but also gate creation/visibility (see createCv
  // and the list functions), since the spec requires both.
  const attributes = positionAttributes.map((pa) => {
    const value = resolveAttributeValue(pa.attribute, profile, pavByAttributeId);
    const ruleResult = pa.operator
      ? evaluateRule(pa.attribute.type, pa.operator, pa.compareValue ?? '', value)
        ? ('PASS' as const)
        : ('FAIL' as const)
      : null;
    return {
      attributeId: pa.attributeId,
      name: pa.attribute.name,
      type: pa.attribute.type,
      isBuiltIn: pa.attribute.isBuiltIn,
      dropdownOptions: pa.attribute.dropdownOptions,
      version: resolveAttributeVersion(pa.attribute, profile, pavByAttributeId),
      value: formatAttributeValue(pa.attribute.type, value),
      raw: value,
      missing: value === null,
      ruleResult,
    };
  });
  const qualifies = computeQualifies(positionAttributes, profile, pavByAttributeId);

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
    candidateName: profile ? `${profile.firstName} ${profile.lastName}` : '',
    candidateLocation: profile?.location ?? null,
    candidatePhotoUrl: profile?.photoUrl ?? null,
    attributes,
    qualifies,
    projects,
  };
}

// Req: a Publish action, only available once every attribute is filled, makes
// the CV visible to Recruiters (until then it's a private Draft).
export async function publishCv(cvId: string, candidateId: string) {
  const cv = await prisma.cV.findFirst({ where: { id: cvId, candidateId } });
  if (!cv) throw new ApiError(404, 'CV not found');

  const view = await generateCvView(cvId);
  if (view.attributes.some((attribute) => attribute.missing)) {
    throw new ApiError(400, 'Fill in every attribute before publishing');
  }

  await prisma.cV.update({ where: { id: cvId }, data: { status: CvStatus.SUBMITTED } });
}

// Candidates may only open their own CV; Recruiters/Admins may open any CV but
// strictly read-only (req #19) — there is no update path for either role here.
// A Recruiter additionally can't open a CV the candidate no longer qualifies
// for (req: lost access hides the CV, "both from you and Recruiters") — Admins
// have unrestricted access, and the owning candidate can always reach their own.
export async function getCvForViewer(cvId: string, viewer: { id: string; role: Role }) {
  const cv =
    viewer.role === Role.CANDIDATE
      ? await prisma.cV.findFirst({ where: { id: cvId, candidateId: viewer.id } })
      : await prisma.cV.findUnique({ where: { id: cvId } });

  if (!cv) {
    throw new ApiError(404, 'CV not found');
  }

  if (viewer.role === Role.RECRUITER) {
    const qualifies = await candidateQualifies(cv.candidateId, cv.positionId);
    if (!qualifies) {
      throw new ApiError(404, 'CV not found');
    }
  }

  return cv;
}

export async function listCvsForPosition(positionId: string) {
  const cvs = await prisma.cV.findMany({
    where: { positionId, status: CvStatus.SUBMITTED },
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
  if (cvs.length === 0) return cvs;

  const positionAttributes = await prisma.positionAttribute.findMany({
    where: { positionId },
    include: positionAttributeInclude,
  });
  const attributeIds = positionAttributes.map((pa) => pa.attributeId);
  const candidateIds = cvs.map((cv) => cv.candidateId);

  // Two batched queries cover every candidate in this list, however many there
  // are — never one qualification query per row (req #37).
  const [profiles, values] = await Promise.all([
    prisma.profile.findMany({ where: { userId: { in: candidateIds } } }),
    prisma.profileAttributeValue.findMany({ where: { candidateId: { in: candidateIds }, attributeId: { in: attributeIds } } }),
  ]);
  const profileByUserId = new Map(profiles.map((profile) => [profile.userId, profile]));
  const valuesByCandidateId = new Map<string, typeof values>();
  for (const value of values) {
    const list = valuesByCandidateId.get(value.candidateId) ?? [];
    list.push(value);
    valuesByCandidateId.set(value.candidateId, list);
  }

  return cvs.filter((cv) => {
    const pavByAttributeId = new Map((valuesByCandidateId.get(cv.candidateId) ?? []).map((v) => [v.attributeId, v]));
    return computeQualifies(positionAttributes, profileByUserId.get(cv.candidateId) ?? null, pavByAttributeId);
  });
}
