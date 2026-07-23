import { Attribute, Profile, ProfileAttributeValue } from '@prisma/client';

// The subset of ProfileAttributeValue that rule evaluation and display
// actually need — small enough that a synthetic value built from Profile
// (for built-in attributes) can satisfy it without faking unrelated columns
// like id/candidateId/updatedAt.
export type AttributeValueShape = Pick<
  ProfileAttributeValue,
  'valueString' | 'valueNumber' | 'valueBoolean' | 'valueDate' | 'valueDateStart' | 'valueDateEnd' | 'valueDropdownOptionId'
>;

function synth(valueString: string | null): AttributeValueShape {
  return {
    valueString,
    valueNumber: null,
    valueBoolean: null,
    valueDate: null,
    valueDateStart: null,
    valueDateEnd: null,
    valueDropdownOptionId: null,
  };
}

// Me-section fields (req: "built on the same engine" as Attributes, so a
// Position can reference "First Name") are never stored as ProfileAttributeValue
// rows — they live on Profile. This is the one place that bridges the two, so
// generateCvView/evaluateRule never need to know which case they're in.
export function resolveAttributeValue(
  attribute: Attribute,
  profile: Profile | null,
  pavByAttributeId: Map<string, ProfileAttributeValue>,
): AttributeValueShape | null {
  if (!attribute.isBuiltIn) {
    return pavByAttributeId.get(attribute.id) ?? null;
  }
  if (!profile) return null;

  switch (attribute.builtInKey) {
    case 'FIRST_NAME':
      return synth(profile.firstName);
    case 'LAST_NAME':
      return synth(profile.lastName);
    case 'LOCATION':
      return profile.location ? synth(profile.location) : null;
    case 'PHOTO':
      return profile.photoUrl ? synth(profile.photoUrl) : null;
    default:
      return null;
  }
}

// The version a client must send back when editing this attribute's value —
// built-ins are versioned through Profile.version (same as the Me section),
// everything else through its own ProfileAttributeValue.version.
export function resolveAttributeVersion(
  attribute: Attribute,
  profile: Profile | null,
  pavByAttributeId: Map<string, ProfileAttributeValue>,
): number {
  if (attribute.isBuiltIn) return profile?.version ?? 0;
  return pavByAttributeId.get(attribute.id)?.version ?? 0;
}
