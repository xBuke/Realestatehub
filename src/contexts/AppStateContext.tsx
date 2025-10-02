'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Role = 'admin' | 'agent';

interface AppStateContextType {
  role: Role;
  setRole: (role: Role) => void;
  isAdmin: boolean;
  isAgent: boolean;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

interface AppStateProviderProps {
  children: ReactNode;
}

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [role, setRoleState] = useState<Role>('agent');

  // Load role from localStorage on mount
  useEffect(() => {
    const savedRole = localStorage.getItem('role') as Role;
    if (savedRole && (savedRole === 'admin' || savedRole === 'agent')) {
      setRoleState(savedRole);
    }
  }, []);

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    localStorage.setItem('role', newRole);
  };

  const isAdmin = role === 'admin';
  const isAgent = role === 'agent';

  return (
    <AppStateContext.Provider value={{ role, setRole, isAdmin, isAgent }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}
