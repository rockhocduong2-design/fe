'use client';

import React, { useState, useEffect } from 'react';
import { staffApi } from '../services/staff.api';
import { roleApi } from '../services/role.api';
import { StaffDTO, CreateStaffRequest } from '../types/staff.types';
import { RoleDTO } from '../types/role.types';

export default function StaffManagementTab() {
  const [staffList, setStaffList] = useState<StaffDTO[]>([]);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState<CreateStaffRequest>({
    firstName: '', lastName: '', email: '', phone: '', password: '', roleId: 0,
  });

  const [editingStaff, setEditingStaff] = useState<StaffDTO | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(0);

  const loadData = async () => {
    try {
      setLoading(true);
      const [staffData, rolesData] = await Promise.all([ staffApi.getStaffList(), roleApi.getRoles() ]);
      setStaffList(staffData);
      setRoles(rolesData);
      if (rolesData.length > 0 && newStaff.roleId === 0) {
        setNewStaff(prev => ({ ...prev, roleId: rolesData[0].id }));
      }
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await staffApi.createStaff(newStaff);
      alert('🎉 Đã cấp tài khoản nhân sự thành công!');
      setIsCreateModalOpen(false);
      setNewStaff({ firstName: '', lastName: '', email: '', phone: '', password: '', roleId: roles[0]?.id || 0 });
      loadData();
    } catch (error: any) {
      alert(`❌ Lỗi tạo tài khoản: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!editingStaff || !selectedRoleId) return;
    try {
      setSubmitting(true);
      await staffApi.updateStaffRole(editingStaff.id, selectedRoleId);
      alert(`🎉 Đã đổi quyền thành công!`);
      setEditingStaff(null);
      loadData();
    } catch (error: any) {
      alert(`❌ Lỗi cập nhật quyền: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 text-sm">Đang tải danh sách nhân sự...</div>;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col font-sans">
      {/* HEADER TAB */}
      <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50/50">
        <div>
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">Danh sách tài khoản hệ thống</h2>
        </div>
        <button onClick={() => setIsCreateModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition shadow-2xs cursor-pointer">
          + Cấp Tài Khoản Mới
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto max-h-[65vh] custom-scrollbar">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="sticky top-0 bg-slate-100/90 backdrop-blur border-b border-slate-200 text-slate-500 font-extrabold uppercase z-10">
            <tr>
              <th className="p-3 whitespace-nowrap">Mã NV</th>
              <th className="p-3">Nhân viên</th>
              <th className="p-3">Liên hệ</th>
              <th className="p-3">Vai trò (Role)</th>
              <th className="p-3 text-center">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
            {staffList.map((staff) => {
              const isAdmin = staff.roleSlug === 'ADMIN';
              return (
                <tr key={staff.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono text-slate-400">#{staff.id}</td>
                  <td className="p-3">
                    <p className="font-bold text-slate-900">{staff.lastName} {staff.firstName}</p>
                  </td>
                  <td className="p-3">
                    <p>{staff.email}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{staff.phone}</p>
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${isAdmin ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                      {isAdmin && '👑 '} {staff.roleName}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Đang HĐ</span>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => {
                        setEditingStaff(staff);
                        const currentRole = roles.find(r => r.slug === staff.roleSlug);
                        setSelectedRoleId(currentRole?.id || roles[0]?.id || 0);
                      }}
                      className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md border border-blue-200 transition"
                    >
                      Đổi Quyền
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL TẠO MỚI */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <form onSubmit={handleCreateStaff} className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden text-xs">
            <div className="p-4 border-b bg-slate-50/50 flex justify-between">
              <h3 className="font-black text-slate-800 uppercase text-sm">Cấp Tài Khoản Nhân Viên</h3>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              <div><label className="block font-bold mb-1">Họ *</label><input required type="text" value={newStaff.lastName} onChange={e => setNewStaff({...newStaff, lastName: e.target.value})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none" /></div>
              <div><label className="block font-bold mb-1">Tên *</label><input required type="text" value={newStaff.firstName} onChange={e => setNewStaff({...newStaff, firstName: e.target.value})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none" /></div>
              <div><label className="block font-bold mb-1">Email *</label><input required type="email" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none" /></div>
              <div><label className="block font-bold mb-1">SĐT *</label><input required type="tel" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none" /></div>
              <div className="col-span-2"><label className="block font-bold mb-1">Mật khẩu (≥ 6 ký tự) *</label><input required type="password" value={newStaff.password} onChange={e => setNewStaff({...newStaff, password: e.target.value})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none" /></div>
              <div className="col-span-2">
                <label className="block font-bold mb-1">Gán Vai trò (Role) *</label>
                <select value={newStaff.roleId} onChange={e => setNewStaff({...newStaff, roleId: Number(e.target.value)})} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none font-bold">
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name} ({r.slug})</option>)}
                </select>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t flex justify-end gap-2">
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-1.5 bg-white border rounded-lg font-bold">Hủy</button>
              <button type="submit" disabled={submitting} className="px-5 py-1.5 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-50">{submitting ? 'Đang lưu...' : 'Tạo Tài Khoản'}</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL ĐỔI QUYỀN */}
      {editingStaff && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full shadow-2xl border border-slate-100 overflow-hidden text-xs">
            <div className="p-4 border-b bg-slate-50/50">
              <h3 className="font-black text-slate-800 uppercase">Đổi Quyền: <span className="text-blue-600">{editingStaff.lastName} {editingStaff.firstName}</span></h3>
            </div>
            <div className="p-5">
              <label className="block font-bold mb-2">Vai trò mới:</label>
              <select value={selectedRoleId} onChange={e => setSelectedRoleId(Number(e.target.value))} className="w-full p-2 border rounded-lg focus:border-blue-600 outline-none font-bold text-sm">
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="p-4 bg-slate-50 border-t flex justify-end gap-2">
              <button type="button" onClick={() => setEditingStaff(null)} className="px-4 py-1.5 bg-white border rounded-lg font-bold">Hủy</button>
              <button type="button" onClick={handleUpdateRole} disabled={submitting} className="px-5 py-1.5 bg-blue-600 text-white rounded-lg font-bold">{submitting ? 'Đang lưu...' : 'Cập nhật'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}