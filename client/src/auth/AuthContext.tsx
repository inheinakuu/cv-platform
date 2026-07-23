import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCurrentUser } from '../api/auth.api';
import type { CurrentUser } from '../api/auth.api';

interface AuthContextValue {
  user: CurrentUser | undefined;
  isLoading: boolean;
  // Recruiter or Admin — computed once here since several pages need it
  // (Position/CV visibility, the "linked to public profile" rule, nav links).
  isStaff: boolean;
  refetchUser: () => Promise<unknown>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  const refetchUser = () => queryClient.invalidateQueries({ queryKey: ['currentUser'] });
  const isStaff = data?.role === 'RECRUITER' || data?.role === 'ADMIN';

  return <AuthContext.Provider value={{ user: data, isLoading, isStaff, refetchUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
