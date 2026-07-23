import { httpClient } from './httpClient';

export interface CandidatePublicProfile {
  firstName: string;
  lastName: string;
  location: string | null;
  photoUrl: string | null;
}

export interface CandidatePublicCv {
  id: string;
  positionId: string;
  positionTitle: string;
  createdAt: string;
}

export function fetchCandidatePublicProfile(candidateId: string) {
  return httpClient.get<CandidatePublicProfile>(`/candidates/${candidateId}/public-profile`);
}

export function fetchCandidatePublicCvs(candidateId: string) {
  return httpClient.get<CandidatePublicCv[]>(`/candidates/${candidateId}/cvs`);
}
