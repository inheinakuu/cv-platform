import { AttributeType } from '@prisma/client';
import { AttributeValueShape } from '../../domain/attributeValues/resolveAttributeValue';

// Picks the one populated column that matches the attribute's type and
// returns a plain display value, or null if nothing has been set yet.
export function formatAttributeValue(type: AttributeType, value: AttributeValueShape | null) {
  if (!value) return null;

  switch (type) {
    case AttributeType.STRING:
    case AttributeType.MARKDOWN:
    case AttributeType.IMAGE:
      return value.valueString ?? null;
    case AttributeType.NUMBER:
      return value.valueNumber ?? null;
    case AttributeType.BOOLEAN:
      return value.valueBoolean ?? null;
    case AttributeType.DATE:
      return value.valueDate ?? null;
    case AttributeType.PERIOD:
      return value.valueDateStart || value.valueDateEnd
        ? { start: value.valueDateStart, end: value.valueDateEnd }
        : null;
    case AttributeType.DROPDOWN:
      return value.valueDropdownOptionId ?? null;
    default:
      return null;
  }
}
