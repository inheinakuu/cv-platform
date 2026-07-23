import { httpClient } from './httpClient';
import type { Attribute, AttributeType } from './attributes.api';

export type AccessOperator = 'EQ' | 'NEQ' | 'GT' | 'GTE' | 'LT' | 'LTE' | 'CONTAINS' | 'IN_LIST';

// Mirrors server/src/domain/accessRules/allowedOperators.ts — the server is the
// authority (it revalidates on every write), this only drives which options
// the rule-builder dropdown offers for a given attribute type.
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

export interface PositionAttributeLink {
  attributeId: string;
  operator: AccessOperator | null;
  compareValue: string | null;
  attribute: Attribute;
}

export interface Position {
  id: string;
  title: string;
  description: string;
  maxProjects: number;
  requiredTagIds: string[];
  version: number;
  createdAt: string;
  attributes: PositionAttributeLink[];
}

export function fetchPositions(tagId?: string) {
  return httpClient.get<Position[]>(`/positions${tagId ? `?tag=${tagId}` : ''}`);
}

export function fetchLatestPositions() {
  return httpClient.get<Position[]>('/positions/latest');
}

export function fetchPopularPositions() {
  return httpClient.get<Position[]>('/positions/popular');
}

export function fetchPosition(id: string) {
  return httpClient.get<Position>(`/positions/${id}`);
}

export function createPosition(input: { title: string; description: string }) {
  return httpClient.post<Position>('/positions', input);
}

export function copyPosition(id: string) {
  return httpClient.post<Position>(`/positions/${id}/copy`);
}

export function deletePosition(id: string) {
  return httpClient.delete<void>(`/positions/${id}`);
}

export function updatePosition(
  id: string,
  input: { version: number; title?: string; description?: string; maxProjects?: number },
) {
  return httpClient.put<void>(`/positions/${id}`, input);
}

export interface PositionAttributeRuleInput {
  attributeId: string;
  operator?: AccessOperator;
  compareValue?: string;
}

export function setPositionAttributes(id: string, attributes: PositionAttributeRuleInput[]) {
  return httpClient.put<void>(`/positions/${id}/attributes`, { attributes });
}
