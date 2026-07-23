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

export interface CvSearchHit {
  id: string;
  positionId: string;
  positionTitle: string;
  candidateName: string;
  likeCount: number;
}

export interface SearchResults {
  positions: PositionSearchHit[];
  candidates: CandidateSearchHit[];
  cvs: CvSearchHit[];
}

export function search(query: string) {
  return httpClient.get<SearchResults>(`/search?q=${encodeURIComponent(query)}`);
}
