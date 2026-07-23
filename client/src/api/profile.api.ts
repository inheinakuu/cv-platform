import { httpClient } from './httpClient';

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  location: string | null;
  photoUrl: string | null;
  version: number;
}

export function fetchMyProfile() {
  return httpClient.get<Profile>('/profile/me');
}

export function updateMyProfile(input: {
  version: number;
  firstName: string;
  lastName: string;
  location?: string;
  photoUrl?: string;
}) {
  return httpClient.put<void>('/profile/me', input);
}
