import { httpClient } from './httpClient';
import type { Position } from './positions.api';
import type { AttributeType, DropdownOption } from './attributes.api';
import type { Project } from './projects.api';

export interface CvSummary {
  id: string;
  positionId: string;
  status: 'DRAFT' | 'SUBMITTED';
  createdAt: string;
  version: number;
  position: Position;
}

export interface CvAttributeRawValue {
  valueString: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  valueDate: string | null;
  valueDateStart: string | null;
  valueDateEnd: string | null;
  valueDropdownOptionId: string | null;
}

export interface CvAttributeRow {
  attributeId: string;
  name: string;
  type: AttributeType;
  isBuiltIn: boolean;
  dropdownOptions: DropdownOption[];
  version: number;
  value: unknown;
  raw: CvAttributeRawValue | null;
  missing: boolean;
  ruleResult: 'PASS' | 'FAIL' | null;
}

export interface CvView {
  cvId: string;
  status: 'DRAFT' | 'SUBMITTED';
  positionId: string;
  positionTitle: string;
  candidateName: string;
  candidateLocation: string | null;
  candidatePhotoUrl: string | null;
  attributes: CvAttributeRow[];
  qualifies: boolean;
  projects: Project[];
  // Only present when the viewer is a Recruiter/Admin (req #21).
  likeCount?: number;
  likedByMe?: boolean;
}

export interface CandidateCv {
  id: string;
  candidateId: string;
  positionId: string;
  status: 'DRAFT' | 'SUBMITTED';
  createdAt: string;
  candidate: { profile: { firstName: string; lastName: string } | null };
  likes: { recruiterId: string }[];
}

export function fetchMyCvs() {
  return httpClient.get<CvSummary[]>('/cv');
}

export function createCv(positionId: string) {
  return httpClient.post<CvSummary>('/cv', { positionId });
}

export function fetchCvView(id: string) {
  return httpClient.get<CvView>(`/cv/${id}/view`);
}

export function publishCv(id: string) {
  return httpClient.post<void>(`/cv/${id}/publish`);
}

export function deleteCv(id: string) {
  return httpClient.delete<void>(`/cv/${id}`);
}

export function fetchCvsForPosition(positionId: string) {
  return httpClient.get<CandidateCv[]>(`/cv/by-position/${positionId}`);
}
