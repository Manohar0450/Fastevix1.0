'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export type UserRole = 'cofounder' | 'ceo' | 'manager' | 'hr' | 'finance' | 'employee';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  designation?: string;
  monthlyBasePay?: number;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (u: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, login: () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const s = localStorage.getItem('fastevix_user');
      if (s) setUser(JSON.parse(s));
    } catch {
      localStorage.removeItem('fastevix_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (u: AuthUser) => {
    setUser(u);
    ((k, v) => { if (typeof window !== 'undefined') { (window as any).__FASTEVIX_TAB_AUTH__ = true; sessionStorage.setItem(k, v); } localStorage.setItem(k, v); })('fastevix_user', JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fastevix_user');
    router.push('/login');
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
