import { httpClient } from './httpClient';

export interface StatsSummary {
  candidates: number;
  positions: number;
  cvs: number;
  likes: number;
}

export interface TagCloudEntry {
  name: string;
  count: number;
}

export function fetchStatsSummary() {
  return httpClient.get<StatsSummary>('/stats/summary');
}

export function fetchTagCloud() {
  return httpClient.get<TagCloudEntry[]>('/stats/tag-cloud');
}
