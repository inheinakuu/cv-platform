import { Attribute, PositionAttribute } from '@prisma/client';
import { prisma } from '../prisma';
import { computeQualifies } from '../domain/accessRules/computeQualification';

type PositionAttributeWithAttribute = PositionAttribute & { attribute: Attribute };

interface QualifiableRow {
  candidateId: string;
  positionAttributes: PositionAttributeWithAttribute[];
}

// Shared by every CV list (own, per-position, search, public-profile): batches
// one profile fetch and one PAV fetch across every candidate/attribute in the
// list, then filters in memory — never one qualification query per row (req #37).
export async function filterQualifying<T extends QualifiableRow>(rows: T[]): Promise<T[]> {
  if (rows.length === 0) return rows;

  const candidateIds = [...new Set(rows.map((row) => row.candidateId))];
  const attributeIds = [...new Set(rows.flatMap((row) => row.positionAttributes.map((pa) => pa.attributeId)))];

  const [profiles, values] = await Promise.all([
    prisma.profile.findMany({ where: { userId: { in: candidateIds } } }),
    prisma.profileAttributeValue.findMany({ where: { candidateId: { in: candidateIds }, attributeId: { in: attributeIds } } }),
  ]);
  const profileByCandidateId = new Map(profiles.map((profile) => [profile.userId, profile]));
  const valuesByCandidateId = new Map<string, typeof values>();
  for (const value of values) {
    const list = valuesByCandidateId.get(value.candidateId);
    if (list) list.push(value);
    else valuesByCandidateId.set(value.candidateId, [value]);
  }

  return rows.filter((row) => {
    const pavByAttributeId = new Map((valuesByCandidateId.get(row.candidateId) ?? []).map((v) => [v.attributeId, v]));
    return computeQualifies(row.positionAttributes, profileByCandidateId.get(row.candidateId) ?? null, pavByAttributeId);
  });
}
