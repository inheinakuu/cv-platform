import { httpClient } from './httpClient';

export interface TechnologyTag {
  id: string;
  name: string;
}

export function searchTags(prefix?: string) {
  const qs = prefix ? `?prefix=${encodeURIComponent(prefix)}` : '';
  return httpClient.get<TechnologyTag[]>(`/tags${qs}`);
}
