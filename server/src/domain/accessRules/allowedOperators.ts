import { AccessOperator, AttributeType } from '@prisma/client';

// Which comparison operators make sense for a given Attribute type.
// MARKDOWN/IMAGE/PERIOD are deliberately not rule-eligible — comparing a
// markdown blob, an image URL, or a date range with a single operator is
// ambiguous, so the UI simply doesn't offer rule-building for those types.
export const ALLOWED_OPERATORS: Record<AttributeType, AccessOperator[]> = {
  STRING: ['EQ', 'NEQ', 'CONTAINS'],
  NUMBER: ['EQ', 'NEQ', 'GT', 'GTE', 'LT', 'LTE'],
  BOOLEAN: ['EQ'],
  DATE: ['EQ', 'GT', 'GTE', 'LT', 'LTE'],
  DROPDOWN: ['EQ', 'IN_LIST'],
  PERIOD: [],
  MARKDOWN: [],
  IMAGE: [],
};

export function isOperatorAllowed(type: AttributeType, operator: AccessOperator): boolean {
  return ALLOWED_OPERATORS[type].includes(operator);
}
