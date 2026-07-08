import React, { createContext, useContext, useEffect, useState } from 'react';
import { Role, User } from '../types';
import api from '../services/api';

interface AuthContextType {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  hasRole: (roles: Role[]) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ems_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ems_user');
    if (saved) {
      try {
        return JSON.parse(saved) as User;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          // Verify/refresh user profile from backend on app load
          const response = await api.get<User>('/api/users/profile');
          setUser(response.data);
          localStorage.setItem('ems_user', JSON.stringify(response.data));
        } catch (e) {
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('ems_token', newToken);
    localStorage.setItem('ems_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
    setToken(null);
    setUser(null);
  };

  const hasRole = (roles: Role[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const response = await api.get<User>('/api/users/profile');
        setUser(response.data);
        localStorage.setItem('ems_user', JSON.stringify(response.data));
      } catch (e) {
        console.error('Failed to refresh user profile', e);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, hasRole, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
