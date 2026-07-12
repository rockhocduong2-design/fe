'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { StoredUserData } from '@/features/auth/types';
import { PermissionKey } from '@/types/permissions';

interface CanProps {
  perform: PermissionKey;
  children: React.ReactNode; // Khối giao diện / Nút bấm được bọc bên trong
}

const CanBase = ({ perform, children }: CanProps) => {
  if (typeof window === 'undefined') return null;

  const storageStr = localStorage.getItem('staff-auth-storage') || localStorage.getItem('user');
  if (!storageStr) {
    return null;
  }
  try {
    const parsedData = JSON.parse(storageStr);
    const user: StoredUserData = parsedData?.state?.user || parsedData?.user || parsedData;
    if (!user || !Array.isArray(user.permissions)) {
      return null;  
    }
    const hasPermission = user.permissions?.includes(perform);
    return hasPermission ? <>{children}</> : null;
  } catch (e) {
    return null;
  }
};

export default dynamic(() => Promise.resolve(CanBase), {
  ssr: false
});