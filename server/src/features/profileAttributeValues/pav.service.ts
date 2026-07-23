import { prisma } from '../../prisma';
import { updateWithVersion } from '../../shared/optimisticUpdate';

export function listOwnValues(candidateId: string) {
  return prisma.profileAttributeValue.findMany({
    where: { candidateId },
    include: { attribute: { include: { category: true, dropdownOptions: true } } },
  });
}

export interface AttributeValueData {
  valueString?: string;
  valueNumber?: number;
  valueBoolean?: boolean;
  valueDate?: Date;
  valueDateStart?: Date;
  valueDateEnd?: Date;
  valueDropdownOptionId?: string;
}

interface UpsertValueInput {
  candidateId: string;
  attributeId: string;
  expectedVersion: number;
  data: AttributeValueData;
}

// "Version 0" doubles as "no row yet" — the client always starts a brand-new
// attribute value at version 0, same as a freshly created row would be.
export async function upsertValue(input: UpsertValueInput) {
  const existing = await prisma.profileAttributeValue.findUnique({
    where: { candidateId_attributeId: { candidateId: input.candidateId, attributeId: input.attributeId } },
  });

  if (!existing) {
    await prisma.profileAttributeValue.create({
      data: { candidateId: input.candidateId, attributeId: input.attributeId, ...input.data },
    });
    return;
  }

  await updateWithVersion(
    prisma.profileAttributeValue,
    { candidateId: input.candidateId, attributeId: input.attributeId },
    input.expectedVersion,
    { ...input.data },
  );
}
