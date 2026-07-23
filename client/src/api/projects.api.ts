import { httpClient } from './httpClient';
import type { TechnologyTag } from './tags.api';

export interface Project {
  id: string;
  name: string;
  startDate: string;
  endDate: string | null;
  description: string;
  version: number;
  tags: { tag: TechnologyTag }[];
}

export function fetchMyProjects() {
  return httpClient.get<Project[]>('/projects');
}

export interface ProjectInput {
  name: string;
  startDate: string;
  endDate?: string;
  description: string;
  tagNames: string[];
}

export function createProject(input: ProjectInput) {
  return httpClient.post<Project>('/projects', input);
}

export function updateProject(id: string, input: ProjectInput & { version: number }) {
  return httpClient.put<void>(`/projects/${id}`, input);
}

export function deleteProject(id: string) {
  return httpClient.delete<void>(`/projects/${id}`);
}
