import { Attribute, PositionAttribute, Profile, ProfileAttributeValue } from '@prisma/client';
import { evaluateRule } from './evaluateRule';
import { resolveAttributeValue } from '../attributeValues/resolveAttributeValue';

type PositionAttributeWithAttribute = PositionAttribute & { attribute: Attribute };

// A Position with no access rules at all is implicitly public — every() on an
// empty/rule-less array is true (req: "a position may be either public or
// restricted using filters"). Rule-less attribute rows never affect the result.
export function computeQualifies(
  positionAttributes: PositionAttributeWithAttribute[],
  profile: Profile | null,
  pavByAttributeId: Map<string, ProfileAttributeValue>,
): boolean {
  return positionAttributes
    .filter((pa) => pa.operator)
    .every((pa) => {
      const value = resolveAttributeValue(pa.attribute, profile, pavByAttributeId);
      return evaluateRule(pa.attribute.type, pa.operator!, pa.compareValue ?? '', value);
    });
}
