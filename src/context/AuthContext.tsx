import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
  updateBalance: (amount: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('tap2eat_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      return null;
    }
  });

  const login = (role: UserRole) => {
    // Mock login based on role
    let newUser: User | null = null;
    if (role === 'student') {
      newUser = { id: 's1', name: 'Krish Bhagat', role: 'student', balance: 500 };
    } else if (role === 'faculty') {
      newUser = { id: 'f1', name: 'Raju Das', role: 'faculty', balance: 2000 };
    } else if (role === 'admin') {
      newUser = { id: 'a1', name: 'Canteen Admin', role: 'admin' };
    }
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('tap2eat_user', JSON.stringify(newUser));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tap2eat_user');
  };
  const updateBalance = (amount: number) => {
    setUser(prev => {
      if (!prev || prev.balance === undefined) return prev;
      const updatedUser = { ...prev, balance: prev.balance + amount };
      localStorage.setItem('tap2eat_user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateBalance }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
