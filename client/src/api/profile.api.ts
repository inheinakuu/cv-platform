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

export interface ProfileUpdateInput {
  version: number;
  firstName: string;
  lastName: string;
  location?: string;
  photoUrl?: string;
}

export function updateMyProfile(input: ProfileUpdateInput) {
  return httpClient.put<void>('/profile/me', input);
}

// Admin equivalents (req #8: edit others' profiles) — same shapes, different owner.
export function fetchProfileForUser(userId: string) {
  return httpClient.get<Profile>(`/users/${userId}/profile`);
}

export function updateProfileForUser(userId: string, input: ProfileUpdateInput) {
  return httpClient.put<void>(`/users/${userId}/profile`, input);
}
