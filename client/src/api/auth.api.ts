import { httpClient } from './httpClient';

export type Role = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';

export interface CurrentUser {
  id: string;
  email: string;
  role: Role;
  profile: {
    firstName: string;
    lastName: string;
    location: string | null;
    photoUrl: string | null;
  } | null;
}

export function fetchCurrentUser() {
  return httpClient.get<CurrentUser>('/auth/me');
}

export function login(email: string, password: string) {
  return httpClient.post<CurrentUser>('/auth/login', { email, password });
}

export function register(input: { email: string; password: string; firstName: string; lastName: string }) {
  return httpClient.post<CurrentUser>('/auth/register', input);
}

export function logout() {
  return httpClient.post<void>('/auth/logout');
}
