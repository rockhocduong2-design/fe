'use client';

import React, { useState } from 'react';
import RoleManagementTab from '@/features/admin-staff-roles/components/RoleManagementTab';
import StaffManagementTab from '@/features/admin-staff-roles/components/StaffManagementTab';

export default function StaffRolesContainerPage() {
  const [activeTab, setActiveTab] = useState<'STAFF' | 'ROLES'>('STAFF');

  return (
    <div className="p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-4 font-sans text-slate-800">
      
      {/* HEADER & TABS NAVIGATION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-2xs gap-4">
        <div>
          <h1 className="text-lg font-black text-slate-900 uppercase tracking-wide">
            Nhân sự & Phân quyền
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Quản lý tài khoản truy cập và thiết lập bảo mật ma trận phân quyền</p>
        </div>

        {/* BUTTON TABS */}
        <div className="flex bg-slate-100/80 p-1 rounded-lg border border-slate-200/50 text-[11px] font-bold shrink-0">
          <button
            onClick={() => setActiveTab('STAFF')}
            className={`px-5 py-1.5 rounded-md transition duration-200 ${
              activeTab === 'STAFF'
                ? 'bg-white text-blue-600 shadow-xs ring-1 ring-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            👥 Tài Khoản Nhân Viên
          </button>
          <button
            onClick={() => setActiveTab('ROLES')}
            className={`px-5 py-1.5 rounded-md transition duration-200 ${
              activeTab === 'ROLES'
                ? 'bg-white text-blue-600 shadow-xs ring-1 ring-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🛡️ Ma Trận Phân Quyền
          </button>
        </div>
      </div>

      {/* NỘI DUNG TABS */}
      <div className="transition-opacity duration-300">
        {activeTab === 'STAFF' && <StaffManagementTab />}
        {activeTab === 'ROLES' && <RoleManagementTab />}
      </div>

    </div>
  );
}