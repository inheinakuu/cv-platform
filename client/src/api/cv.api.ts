import { httpClient } from './httpClient';
import type { Position } from './positions.api';
import type { AttributeType } from './attributes.api';
import type { Project } from './projects.api';

export interface CvSummary {
  id: string;
  positionId: string;
  status: 'DRAFT' | 'SUBMITTED';
  createdAt: string;
  version: number;
  position: Position;
}

export interface CvAttributeRow {
  attributeId: string;
  name: string;
  type: AttributeType;
  value: unknown;
  missing: boolean;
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
  projects: Project[];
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

export function deleteCv(id: string) {
  return httpClient.delete<void>(`/cv/${id}`);
}
