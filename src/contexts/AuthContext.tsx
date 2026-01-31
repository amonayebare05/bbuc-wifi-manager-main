import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Admin, getCurrentAdmin, loginAdmin, logoutAdmin, registerAdmin } from '@/lib/localStorage';

interface AuthContextType {
  admin: Admin | null;
  isAuthenticated: boolean;
  login: (emailOrUsername: string, password: string) => boolean;
  register: (username: string, email: string, password: string) => boolean;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentAdmin = getCurrentAdmin();
    setAdmin(currentAdmin);
    setIsLoading(false);
  }, []);

  const login = (emailOrUsername: string, password: string): boolean => {
    const loggedInAdmin = loginAdmin(emailOrUsername, password);
    if (loggedInAdmin) {
      setAdmin(loggedInAdmin);
      return true;
    }
    return false;
  };

  const register = (username: string, email: string, password: string): boolean => {
    const newAdmin = registerAdmin(username, email, password);
    if (newAdmin) {
      setAdmin(newAdmin);
      loginAdmin(email, password);
      return true;
    }
    return false;
  };

  const logout = () => {
    logoutAdmin();
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin,
        login,
        register,
        logout,
        isLoading,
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
