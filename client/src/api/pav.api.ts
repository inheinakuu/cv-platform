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

export function upsertAttributeValue(attributeId: string, input: AttributeValueInput) {
  return httpClient.put<void>(`/profile/attribute-values/${attributeId}`, input);
}
