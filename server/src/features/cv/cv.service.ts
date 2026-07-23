import { CvStatus, Role } from '@prisma/client';
import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { filterQualifying } from '../../shared/filterQualifying';
import { evaluateRule } from '../../domain/accessRules/evaluateRule';
import { computeQualifies } from '../../domain/accessRules/computeQualification';
import { resolveAttributeValue, resolveAttributeVersion } from '../../domain/attributeValues/resolveAttributeValue';
import { formatAttributeValue } from './formatAttributeValue';

const positionAttributeInclude = { attribute: { include: { dropdownOptions: true } } } as const;

// Shared by candidateQualifies and generateCvView — both need "this
// candidate's values for exactly the attributes this position cares about."
async function fetchAttributeContext(candidateId: string, positionId: string) {
  const [profile, positionAttributes] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: candidateId } }),
    prisma.positionAttribute.findMany({ where: { positionId }, include: positionAttributeInclude }),
  ]);
  const values = await prisma.profileAttributeValue.findMany({
    where: { candidateId, attributeId: { in: positionAttributes.map((pa) => pa.attributeId) } },
  });
  const pavByAttributeId = new Map(values.map((value) => [value.attributeId, value]));
  return { profile, positionAttributes, pavByAttributeId };
}

async function candidateQualifies(candidateId: string, positionId: string): Promise<boolean> {
  const { profile, positionAttributes, pavByAttributeId } = await fetchAttributeContext(candidateId, positionId);
  return computeQualifies(positionAttributes, profile, pavByAttributeId);
}

// Req: if a Candidate loses access to a position, their CV for it isn't
// deleted — it's just hidden from lists (both theirs and Recruiters').
export async function listOwnCvs(candidateId: string) {
  const cvs = await prisma.cV.findMany({
    where: { candidateId },
    include: { position: { include: { attributes: { include: positionAttributeInclude } } } },
    orderBy: { createdAt: 'desc' },
  });

  const qualifying = await filterQualifying(
    cvs.map((cv) => ({ candidateId, positionAttributes: cv.position.attributes, cv })),
  );

  return qualifying.map(({ cv }) => {
    const { attributes: _attributes, ...position } = cv.position;
    return { ...cv, position };
  });
}

export async function createCv(candidateId: string, positionId: string) {
  const existing = await prisma.cV.findUnique({ where: { candidateId_positionId: { candidateId, positionId } } });
  if (existing) {
    throw new ApiError(409, 'A CV for this position already exists');
  }

  // Req: "Candidates may create CVs only for positions they are authorized to
  // access" — a position with no access rules at all is implicitly public.
  if (!(await candidateQualifies(candidateId, positionId))) {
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
  const [position, { profile, positionAttributes, pavByAttributeId }] = await Promise.all([
    prisma.position.findUniqueOrThrow({ where: { id: cv.positionId } }),
    fetchAttributeContext(cv.candidateId, cv.positionId),
  ]);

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
    qualifies: computeQualifies(positionAttributes, profile, pavByAttributeId),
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
  if (viewer.role === Role.RECRUITER && !(await candidateQualifies(cv.candidateId, cv.positionId))) {
    throw new ApiError(404, 'CV not found');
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

  const qualifying = await filterQualifying(cvs.map((cv) => ({ ...cv, positionAttributes })));
  return qualifying.map(({ positionAttributes: _positionAttributes, ...cv }) => cv);
}
