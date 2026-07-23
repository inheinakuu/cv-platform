import { httpClient } from './httpClient';
import type { Attribute } from './attributes.api';

export interface Position {
  id: string;
  title: string;
  description: string;
  maxProjects: number;
  version: number;
  createdAt: string;
  attributes: { attributeId: string; attribute: Attribute }[];
}

export function fetchPositions() {
  return httpClient.get<Position[]>('/positions');
}

export function fetchPosition(id: string) {
  return httpClient.get<Position>(`/positions/${id}`);
}

export function createPosition(input: { title: string; description: string }) {
  return httpClient.post<Position>('/positions', input);
}

export function setPositionAttributes(id: string, attributeIds: string[]) {
  return httpClient.put<void>(`/positions/${id}/attributes`, { attributeIds });
}
