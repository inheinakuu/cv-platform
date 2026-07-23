import { httpClient } from './httpClient';

export interface StatsSummary {
  candidates: number;
  recruiters: number;
  positions: number;
  submittedCvs: number;
  cvsLast24h: number;
}

export interface TagCloudEntry {
  id: string;
  name: string;
  count: number;
}

export function fetchStatsSummary() {
  return httpClient.get<StatsSummary>('/stats/summary');
}

export function fetchTagCloud() {
  return httpClient.get<TagCloudEntry[]>('/stats/tag-cloud');
}
