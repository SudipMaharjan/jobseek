'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/useToast';
import { User } from '@/types';

interface AuthContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  login: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();

  const fetchUser = async (token: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/user-profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        //invalid token, remove it
        localStorage.removeItem('AWE_accessToken');
        return false;
      }

      const userData = await res.json();
      setUser(userData);
      return true;
    } catch (error) {
      console.error('Auth error:', error);
      //network error or other issues
      localStorage.removeItem('AWE_accessToken');
      return false;
    }
  };

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('AWE_accessToken');
      const refreshToken = localStorage.getItem('AWE_refreshToken');

      if (!token && !refreshToken) {
        //no tokens, user is not authenticated
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      if (token) {
        //try with existing access token first
        const isValid = await fetchUser(token);
        if (isValid) {
          setIsAuthenticated(true);
          return;
        }
      }

      //if access token failed and we have refresh token, try refreshing
      if (refreshToken) {
        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
          });

          if (response.ok) {
            const data = await response.json();
            localStorage.setItem('AWE_accessToken', data.accessToken);

            const isValid = await fetchUser(data.accessToken);
            if (isValid) {
              setIsAuthenticated(true);
              return;
            }
          }
        } catch (error) {
          console.error('Token refresh failed:', error);
        }
      }

      //all attempts failed
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('AWE_accessToken');
      localStorage.removeItem('AWE_refreshToken');

      if (token || refreshToken) {
        toast.show('Session expired. Please log in again.', 'warn');
      }
    } catch (error) {
      //fallback for any unexpected errors
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('AWE_accessToken');
      localStorage.removeItem('AWE_refreshToken');
    } finally {
      //always set loading to false, no matter what happens
      setIsLoading(false);
    }
  };

  const login = async (accessToken: string, refreshToken: string) => {
    localStorage.setItem('AWE_accessToken', accessToken);
    localStorage.setItem('AWE_refreshToken', refreshToken);
    setIsAuthenticated(true);

    //try to fetch user data after login
    try {
      await fetchUser(accessToken);
    } catch (error) {
      console.error('Error fetching user after login:', error);
    }
  };

  const logout = () => {
    localStorage.removeItem('AWE_accessToken');
    localStorage.removeItem('AWE_refreshToken');
    setIsAuthenticated(false);
    setUser(null);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('AWE_accessToken');
    if (token) {
      await fetchUser(token);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value: AuthContextType = {
    isLoading,
    isAuthenticated,
    user,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
