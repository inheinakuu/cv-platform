import { httpClient } from './httpClient';
import type { Role } from './auth.api';

export interface AdminUser {
  id: string;
  email: string;
  role: Role;
  blocked: boolean;
  createdAt: string;
  profile: { firstName: string; lastName: string } | null;
}

export function fetchUsers() {
  return httpClient.get<AdminUser[]>('/users');
}

export function setUserRole(id: string, role: Role) {
  return httpClient.put<AdminUser>(`/users/${id}/role`, { role });
}

export function setUserBlocked(id: string, blocked: boolean) {
  return httpClient.put<AdminUser>(`/users/${id}/blocked`, { blocked });
}

export function deleteUser(id: string) {
  return httpClient.delete<void>(`/users/${id}`);
}
