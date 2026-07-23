import { AccessOperator, AttributeType } from '@prisma/client';
import { AttributeValueShape } from '../attributeValues/resolveAttributeValue';

// Every branch does a typed, in-memory comparison — operator and compareValue
// never reach a SQL string, so there's no injection surface here at all.
// Takes the narrow AttributeValueShape (not the full ProfileAttributeValue
// row) so a synthetic value built from Profile for built-in attributes
// (see resolveAttributeValue.ts) satisfies it without faking unrelated columns.
export function evaluateRule(
  attributeType: AttributeType,
  operator: AccessOperator,
  compareValue: string,
  actualValue: AttributeValueShape | null,
): boolean {
  if (!actualValue) return false;

  switch (attributeType) {
    case 'NUMBER':
      return evaluateNumber(operator, Number(compareValue), actualValue.valueNumber);
    case 'DATE':
      return evaluateDate(operator, new Date(compareValue), actualValue.valueDate);
    case 'BOOLEAN':
      return actualValue.valueBoolean === (compareValue === 'true');
    case 'DROPDOWN':
      return operator === 'IN_LIST'
        ? compareValue.split(',').includes(actualValue.valueDropdownOptionId ?? '')
        : actualValue.valueDropdownOptionId === compareValue;
    case 'STRING':
      return operator === 'CONTAINS'
        ? (actualValue.valueString ?? '').includes(compareValue)
        : actualValue.valueString === compareValue;
    default:
      // PERIOD / MARKDOWN / IMAGE are not rule-eligible (see allowedOperators.ts).
      return false;
  }
}

function evaluateNumber(operator: AccessOperator, expected: number, actual: number | null): boolean {
  if (actual === null) return false;
  switch (operator) {
    case 'EQ':
      return actual === expected;
    case 'NEQ':
      return actual !== expected;
    case 'GT':
      return actual > expected;
    case 'GTE':
      return actual >= expected;
    case 'LT':
      return actual < expected;
    case 'LTE':
      return actual <= expected;
    default:
      return false;
  }
}

function evaluateDate(operator: AccessOperator, expected: Date, actual: Date | null): boolean {
  if (!actual) return false;
  const a = actual.getTime();
  const e = expected.getTime();
  switch (operator) {
    case 'EQ':
      return a === e;
    case 'GT':
      return a > e;
    case 'GTE':
      return a >= e;
    case 'LT':
      return a < e;
    case 'LTE':
      return a <= e;
    default:
      return false;
  }
}
