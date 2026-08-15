import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AuthService } from '@/services/auth/AuthService';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const service = new AuthService();

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(!service.configured);

  useEffect(() => {
    service
      .getSnapshot()
      .then((snapshot) => {
        setUser(snapshot.user);
        setDemoMode(snapshot.demoMode);
      })
      .catch(() => {
        setUser(null);
        setDemoMode(!service.configured);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      demoMode,
      signIn: async (email, password) => {
        const snapshot = await service.signIn(email, password);
        setUser(snapshot.user);
        setDemoMode(snapshot.demoMode);
      },
      signUp: async (email, password) => {
        const snapshot = await service.signUp(email, password);
        setUser(snapshot.user);
        setDemoMode(snapshot.demoMode);
      },
      signOut: async () => {
        await service.signOut();
        setUser(null);
      },
    }),
    [demoMode, loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
};
