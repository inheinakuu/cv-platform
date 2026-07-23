import { httpClient } from './httpClient';
import type { Attribute } from './attributes.api';

export interface ProfileAttributeValue {
  id: string;
  attributeId: string;
  attribute: Attribute;
  valueString: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  valueDate: string | null;
  valueDateStart: string | null;
  valueDateEnd: string | null;
  valueDropdownOptionId: string | null;
  version: number;
}

export function fetchMyAttributeValues() {
  return httpClient.get<ProfileAttributeValue[]>('/profile/attribute-values');
}

// Admin equivalent (req #8: edit others' data) — same shape, different owner.
export function fetchAttributeValuesForUser(userId: string) {
  return httpClient.get<ProfileAttributeValue[]>(`/users/${userId}/attribute-values`);
}

export interface AttributeValueInput {
  version: number;
  valueString?: string;
  valueNumber?: number;
  valueBoolean?: boolean;
  valueDate?: string;
  valueDateStart?: string;
  valueDateEnd?: string;
  valueDropdownOptionId?: string;
}

// `forUserId` routes through the admin endpoint instead of "my own" — same
// upsert-with-version semantics on the server either way.
export function upsertAttributeValue(attributeId: string, input: AttributeValueInput, forUserId?: string) {
  const path = forUserId ? `/users/${forUserId}/attribute-values/${attributeId}` : `/profile/attribute-values/${attributeId}`;
  return httpClient.put<void>(path, input);
}
