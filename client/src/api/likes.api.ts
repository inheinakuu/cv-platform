import { httpClient } from './httpClient';

export function likeCv(cvId: string) {
  return httpClient.post<void>(`/likes/${cvId}`);
}

export function unlikeCv(cvId: string) {
  return httpClient.delete<void>(`/likes/${cvId}`);
}
