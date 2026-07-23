import { createContext, use, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { api, tokenStore } from '@/services/api';
import type { User } from '@/types';

type Auth = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateProfile: (payload: Partial<User>) => Promise<void>;
  setSessionUser: (user: User) => void;
  logout: () => Promise<void>;
};

type AuthResponse = { token: string; user: User };
const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tokenStore.get().then(async (token) => {
      if (!token) return;
      try {
        setUser((await api.get<User>('/auth/me')).data);
      } catch {
        await tokenStore.remove();
      }
    }).finally(() => setLoading(false));
  }, []);

  const accept = async (request: Promise<{ data: AuthResponse }>) => {
    const { data } = await request;
    if (!data.token || !data.user?.role) throw new Error('El backend devolvió una respuesta de autenticación inválida.');
    await tokenStore.set(data.token);
    setUser(data.user);
    router.replace(data.user.role === 'ADMIN' ? '/admin' : '/(user)');
  };

  return (
    <AuthContext
      value={{
        user,
        loading,
        login: (email, password) => accept(api.post('/auth/login', { email, password })),
        register: (name, email, password) => accept(api.post('/auth/register', { name, email, password })),
        updateProfile: async (payload) => {
          const { data } = await api.put<User>('/users/profile', payload);
          setUser(data);
        },
        setSessionUser: setUser,
        logout: async () => {
          await tokenStore.remove();
          setUser(null);
          router.replace('/(user)');
        },
      }}
    >
      {children}
    </AuthContext>
  );
}

export const useAuth = () => {
  const value = use(AuthContext);
  if (!value) throw new Error('AuthProvider ausente');
  return value;
};
