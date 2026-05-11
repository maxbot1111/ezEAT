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
  const [user, setUser] = useState<User | null>(null);

  const login = (role: UserRole) => {
    // Mock login based on role
    if (role === 'student') {
      setUser({ id: 's1', name: 'Alex Student', role: 'student', balance: 500 });
    } else if (role === 'faculty') {
      setUser({ id: 'f1', name: 'Dr. Faculty', role: 'faculty', balance: 2000 });
    } else if (role === 'admin') {
      setUser({ id: 'a1', name: 'Canteen Admin', role: 'admin' });
    }
  };

  const logout = () => {
    setUser(null);
  };
  const updateBalance = (amount: number) => {
    setUser(prev => {
      if (!prev || prev.balance === undefined) return prev;
      return { ...prev, balance: prev.balance + amount };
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
