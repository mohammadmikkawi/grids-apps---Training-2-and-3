import React, { createContext, useContext, useMemo, useState } from 'react';
import { AuthContextValue } from '../types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);

  const value = useMemo(() => ({
    email,
    signIn: (userEmail: string) => setEmail(userEmail),
    signOut: () => setEmail(null)
  }), [email]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
