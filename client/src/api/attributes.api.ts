import { httpClient } from './httpClient';
import type { Category } from './categories.api';

export type AttributeType = 'STRING' | 'MARKDOWN' | 'IMAGE' | 'NUMBER' | 'DATE' | 'PERIOD' | 'BOOLEAN' | 'DROPDOWN';

export interface DropdownOption {
  id: string;
  label: string;
}

export interface Attribute {
  id: string;
  name: string;
  description: string | null;
  type: AttributeType;
  categoryId: string;
  category: Category;
  dropdownOptions: DropdownOption[];
  isBuiltIn: boolean;
  version: number;
}

export function fetchAttributes(params: { prefix?: string; categoryId?: string; recentlyUsed?: boolean } = {}) {
  const query = new URLSearchParams();
  if (params.prefix) query.set('prefix', params.prefix);
  if (params.categoryId) query.set('category', params.categoryId);
  if (params.recentlyUsed) query.set('recentlyUsed', 'true');
  const qs = query.toString();
  return httpClient.get<Attribute[]>(`/attributes${qs ? `?${qs}` : ''}`);
}

export function createAttribute(input: {
  name: string;
  description?: string;
  type: AttributeType;
  categoryId: string;
  dropdownOptions?: string[];
}) {
  return httpClient.post<Attribute>('/attributes', input);
}

export function updateAttribute(
  id: string,
  input: { version: number; name?: string; description?: string; categoryId?: string },
) {
  return httpClient.put<void>(`/attributes/${id}`, input);
}

export function deleteAttribute(id: string) {
  return httpClient.delete<void>(`/attributes/${id}`);
}
