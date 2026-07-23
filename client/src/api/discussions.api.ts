import { httpClient } from './httpClient';

export interface DiscussionMessage {
  id: string;
  positionId: string;
  authorId: string;
  body: string;
  createdAt: string;
  author: { profile: { firstName: string; lastName: string } | null };
}

export function fetchDiscussion(positionId: string) {
  return httpClient.get<DiscussionMessage[]>(`/discussions/${positionId}`);
}

export function postDiscussionMessage(positionId: string, body: string) {
  return httpClient.post<DiscussionMessage>(`/discussions/${positionId}`, { body });
}
