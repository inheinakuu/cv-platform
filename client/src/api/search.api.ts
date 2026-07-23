import { httpClient } from './httpClient';

export interface PositionSearchHit {
  id: string;
  title: string;
  description: string;
}

export interface CandidateSearchHit {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
}

export interface SearchResults {
  positions: PositionSearchHit[];
  candidates: CandidateSearchHit[];
}

export function search(query: string) {
  return httpClient.get<SearchResults>(`/search?q=${encodeURIComponent(query)}`);
}
