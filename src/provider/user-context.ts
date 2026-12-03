import { createContext, useContext } from 'react';
import type { User } from '@/api/api';

export interface UserContextValue {
  user: User | null;
  isLoading: boolean;
}

export const UserContext = createContext<UserContextValue | null>(null);

export function useUser(): UserContextValue {
  const value = useContext(UserContext);

  if (value === null) {
    throw new Error('useUser must be used inside <UserProvider>.');
  }

  return value;
}
