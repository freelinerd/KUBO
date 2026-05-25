import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { UserSession } from '../api/api';

export type SessionMode = 'terminal' | 'admin';

type AuthState = {
  token?: string;
  user?: UserSession;
  sessionMode: SessionMode;
  setSession: (token: string, user: UserSession, sessionMode?: SessionMode) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      sessionMode: 'terminal',
      setSession: (token, user, sessionMode = 'terminal') => set({ token, user, sessionMode }),
      clearSession: () => set({ token: undefined, user: undefined, sessionMode: 'terminal' }),
    }),
    {
      name: 'kubo-backoffice-auth',
    },
  ),
);
