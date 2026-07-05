'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { StoredUserData } from '@/features/auth/types';

interface CanProps {
  perform: string;           // Mã quyền cần kiểm tra (Vd: 'delete_room_type')
  children: React.ReactNode; // Khối giao diện / Nút bấm được bọc bên trong
}

const CanBase = ({ perform, children }: CanProps) => {
  if (typeof window === 'undefined') return null;

  const userStr = localStorage.getItem('user');
  if (!userStr) return null;

  try {
    const user: StoredUserData = JSON.parse(userStr);

    if (user.role?.slug === 'ADMIN') return <>{children}</>;

    const hasPermission = user.permissions?.includes(perform);
    return hasPermission ? <>{children}</> : null;
  } catch (e) {
    return null;
  }
};

export default dynamic(() => Promise.resolve(CanBase), {
  ssr: false
});