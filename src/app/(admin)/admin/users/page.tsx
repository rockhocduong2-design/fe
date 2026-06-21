'use client';

import React, { useState, useEffect } from 'react';
import { CreateEmployeeRequest, RoleResponse, StaffResponse, CreateRoleRequest } from '@/features/admin-users/types';
import { createEmployee, getAllRoles, getAllStaffs, createRole } from '@/features/admin-users/services/user.api';

export default function AdminUsersPage() {
  const [staffs, setStaffs] = useState<StaffResponse[]>([]);
  const [roles, setRoles] = useState<RoleResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Trạng thái lọc theo chức vụ (Tab)
  const [activeTab, setActiveTab] = useState<string>('ALL');

  // Trạng thái hiển thị Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateEmployeeRequest>({
    firstName: '', lastName: '', email: '', password: '', phone: '', role: '',
  });

  // Tải dữ liệu khi vào trang
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [fetchedRoles, fetchedStaffs] = await Promise.all([
        getAllRoles(),
        getAllStaffs()
      ]);
      setRoles(fetchedRoles);
      setStaffs(fetchedStaffs);
      // Tự động set chức vụ đầu tiên làm mặc định cho Form
      if (fetchedRoles.length > 0) {
        setFormData(prev => ({ ...prev, role: fetchedRoles[0].slug }));
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createEmployee(formData);
      alert('Cấp tài khoản nhân sự thành công!');
      setIsModalOpen(false);
      fetchInitialData(); // Load lại bảng
      setFormData({ firstName: '', lastName: '', email: '', password: '', phone: '', role: roles[0]?.slug || '' });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lọc danh sách nhân viên dựa trên Tab đang chọn
  const filteredStaffs = activeTab === 'ALL'
    ? staffs
    : staffs.filter(staff => staff.roleSlug === activeTab);

  // THÊM MỚI: Trạng thái hiển thị Form Modal Nhóm Quyền (Role)
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isSubmittingRole, setIsSubmittingRole] = useState(false);
  const [roleFormData, setRoleFormData] = useState<CreateRoleRequest>({
    name: '', slug: '', description: ''
  });

  const handleCreateRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRole(true);
    try {
      await createRole(roleFormData);
      alert('Tạo nhóm quyền mới thành công!');
      setIsRoleModalOpen(false);
      fetchInitialData(); // Load lại toàn bộ danh sách Tab và Bảng
      setRoleFormData({ name: '', slug: '', description: '' });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmittingRole(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

      {/* HEADER & THANH CÔNG CỤ */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản Lý Nhân Sự & Phân Quyền</h2>
          <p className="text-sm text-gray-500 mt-1">Danh sách nhân sự hệ thống và cơ chế cấp quyền động (RBAC).</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setIsRoleModalOpen(true)} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 transition">
            + Thêm Nhóm Quyền (Role)
          </button>
          <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 transition">
            + Thêm Nhân Viên
          </button>
        </div>
      </div>

      {/* THANH TAB GOM NHÓM THEO QUYỀN */}
      <div className="flex gap-2 border-b border-gray-200 mb-6 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-2 text-sm font-bold rounded-lg transition ${activeTab === 'ALL' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          Tất cả Nhân sự ({staffs.length})
        </button>
        {roles.map(role => {
          const count = staffs.filter(s => s.roleSlug === role.slug).length;
          return (
            <button
              key={role.id}
              onClick={() => setActiveTab(role.slug)}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition ${activeTab === role.slug ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              {role.name} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 font-medium">Đang tải dữ liệu nhân sự...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-500 font-medium">⚠️ {error}</div>
      ) : (
        /* BẢNG DANH SÁCH NHÂN SỰ */
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4">ID</th>
                <th className="p-4">Họ & Tên</th>
                <th className="p-4">Tài Khoản (Email)</th>
                <th className="p-4">Số Điện Thoại</th>
                <th className="p-4">Phân Quyền</th>
                <th className="p-4 text-center">Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-800">
              {filteredStaffs.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-400">Không có nhân sự nào trong nhóm này.</td></tr>
              ) : (
                filteredStaffs.map((staff) => (
                  <tr key={staff.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                    <td className="p-4 font-semibold text-gray-500">#{staff.id}</td>
                    <td className="p-4 font-bold text-gray-900">{staff.lastName} {staff.firstName}</td>
                    <td className="p-4 font-medium text-blue-600">{staff.email}</td>
                    <td className="p-4">{staff.phone}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2.5 py-1 rounded font-bold uppercase border ${staff.roleSlug === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {staff.roleName}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold uppercase">
                        {staff.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* POPUP FORM CẤP TÀI KHOẢN MỚI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">Cấp Tài Khoản Nhân Viên Mới</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl">&times;</button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Họ (*)</label>
                  <input required type="text" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Tên (*)</label>
                  <input required type="text" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email nội bộ (*)</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Mật khẩu (*)</label>
                  <input required type="password" minLength={6} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Số điện thoại (*)</label>
                  <input required type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nhóm Quyền (Đổ động từ DB)</label>
                <select
                  required
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-medium bg-gray-50"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.slug}>{r.name} - {r.description}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100 mt-6 gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition">Hủy</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400">
                  {isSubmitting ? 'Đang tạo...' : 'Lưu Tài Khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP FORM TẠO NHÓM QUYỀN MỚI */}
      {isRoleModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">Thêm Nhóm Quyền Mới</h3>
              <button onClick={() => setIsRoleModalOpen(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl">&times;</button>
            </div>

            <form onSubmit={handleCreateRoleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Tên Nhóm Quyền (*)</label>
                <input required type="text" value={roleFormData.name} onChange={e => setRoleFormData({ ...roleFormData, name: e.target.value })} placeholder="Vd: Kế Toán Trưởng" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Mã Quyền (Slug) (*)</label>
                <input required type="text" value={roleFormData.slug} onChange={e => setRoleFormData({ ...roleFormData, slug: e.target.value.toUpperCase().replace(/\s+/g, '_') })} placeholder="Vd: CHIEF_ACCOUNTANT" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm uppercase" />
                <p className="text-xs text-gray-500 mt-1">Viết hoa không dấu, ngăn cách bằng dấu gạch dưới (_).</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Mô tả chức năng (*)</label>
                <textarea required rows={3} value={roleFormData.description} onChange={e => setRoleFormData({ ...roleFormData, description: e.target.value })} placeholder="Vd: Quản lý dòng tiền và doanh thu" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100 mt-6 gap-3">
                <button type="button" onClick={() => setIsRoleModalOpen(false)} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition">Hủy</button>
                <button type="submit" disabled={isSubmittingRole} className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400">
                  {isSubmittingRole ? 'Đang xử lý...' : 'Lưu Nhóm Quyền'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}