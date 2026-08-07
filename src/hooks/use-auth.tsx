'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { decodeJwt } from '@/lib/jwt';
import { AuthUser, LoginResponse } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('accessToken');
    if (token) setUser(decodeJwt(token));
    setIsLoading(false);
  }, []);

  async function login(identifier: string, password: string) {
    const { data } = await api.post<LoginResponse>('/auth/login', { identifier, password });
    // httpOnly غير متاح من الواجهة الأمامية مباشرة؛ في الإنتاج يُفضَّل أن
    // يضع الـ Backend الكوكيز نفسه بخاصية httpOnly عبر endpoint مخصص
    // لمنع الوصول من JavaScript. هنا نخزّنها كخطوة أولى بسيطة للـ MVP.
    Cookies.set('accessToken', data.accessToken, { expires: 1 / 96, secure: true, sameSite: 'strict' }); // 15 دقيقة
    Cookies.set('refreshToken', data.refreshToken, { expires: 7, secure: true, sameSite: 'strict' });
    setUser(decodeJwt(data.accessToken));
    router.push('/dashboard');
  }

  function logout() {
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    setUser(null);
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth يجب أن يُستخدم داخل AuthProvider');
  return ctx;
}
