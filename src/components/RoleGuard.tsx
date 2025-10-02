'use client';

import React, { ReactNode } from 'react';
import { useAppState } from '@/contexts/AppStateContext';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: ('admin' | 'agent')[];
  fallback?: ReactNode;
}

export default function RoleGuard({ children, allowedRoles, fallback = null }: RoleGuardProps) {
  const { role } = useAppState();
  
  if (allowedRoles.includes(role)) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
}
