import type { ReactNode } from 'react';
import { useMe } from '@/api/auth/authApi';
import { UserContext, type UserContextValue } from './user-context';

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const { data, isPending } = useMe();

  const value: UserContextValue = {
    user: data ?? null,
    isLoading: isPending,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
