'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api/client';
import { Employer } from '@/lib/api/types';

interface AuthContextType {
  employer: Employer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateEmployer: (updatedData: Partial<Employer>) => void;
  refreshEmployer: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 🔒 FORTRESS MODE: Загружаем данные с сервера
    const loadUser = async () => {
      try {
        // Загружаем данные только для работодателя
        const userType = api.auth.getUserType?.();
        if (userType !== 'employer') {
          setIsLoading(false);
          return;
        }
        const currentUser = await api.auth.getCurrentUser();
        if (currentUser) setEmployer(currentUser);
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    const authData = await api.auth.login(email, password);
    setEmployer(authData.employer);
  };

  const register = async (data: any) => {
    const authData = await api.auth.register(data);
    setEmployer(authData.employer);
  };

  const logout = () => {
    api.auth.logout();
    setEmployer(null);
    router.push('/login');
  };

  const updateEmployer = (updatedData: Partial<Employer>) => {
    if (employer) {
      const updated = { ...employer, ...updatedData };
      setEmployer(updated);
      // 🔒 FORTRESS MODE: Ничего не сохраняем в localStorage!
      // Данные только в памяти (React state)
    }
  };

  const refreshEmployer = async () => {
    try {
      const currentUser = await api.auth.getCurrentUser();
      if (currentUser) {
        setEmployer(currentUser);
      }
    } catch (error) {
      console.error('Failed to refresh employer:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        employer,
        isAuthenticated: !!employer,
        isLoading,
        login,
        register,
        logout,
        updateEmployer,
        refreshEmployer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

