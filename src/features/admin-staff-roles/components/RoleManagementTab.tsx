'use client';

import React, { useState, useEffect } from 'react';
import { roleApi } from '@/features/admin-staff-roles/services/role.api';
import { RoleDTO, MenuTreeDTO, RoleRequestDTO } from '@/features/admin-staff-roles/types/role.types';

export default function RoleManagementTab() {
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [menuTree, setMenuTree] = useState<MenuTreeDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // null = Đang ở chế độ Tạo mới, Có object = Đang Sửa
  const [selectedRole, setSelectedRole] = useState<RoleDTO | null>(null);

  // State Form bên cột Phải
  const [formData, setFormData] = useState<RoleRequestDTO>({
    name: '',
    slug: '',
    description: '',
    menuIds: [],
    permissionIds: [],
  });

  // 1. Tải dữ liệu ban đầu
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [rolesData, treeData] = await Promise.all([
        roleApi.getRoles(),
        roleApi.getMenuTree(),
      ]);
      setRoles(rolesData);
      setMenuTree(treeData);

      if (rolesData.length > 0) {
        handleSelectRole(rolesData[0]);
      }
    } catch (error: any) {
      alert(`❌ Lỗi tải dữ liệu: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // 2. Chọn Role
  const handleSelectRole = (role: RoleDTO) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      slug: role.slug,
      description: role.description || '',
      menuIds: [...(role.menuIds || [])],
      permissionIds: [...(role.permissionIds || [])],
    });
  };

  // 3. Bấm Thêm mới
  const handleCreateNewClick = () => {
    setSelectedRole(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      menuIds: [],
      permissionIds: [],
    });
  };

  // 4. TICK CHECKBOX QUYỀN CON (Tự động thêm/bớt Menu Cha)
  const handleTogglePermission = (menuId: number, permissionId: number) => {
    setFormData((prev) => {
      const isExist = prev.permissionIds.includes(permissionId);
      let newPermIds = isExist
        ? prev.permissionIds.filter((id) => id !== permissionId)
        : [...prev.permissionIds, permissionId];

      let newMenuIds = [...prev.menuIds];

      if (!isExist && !newMenuIds.includes(menuId)) {
        newMenuIds.push(menuId);
      }

      const menuObj = menuTree.find((m) => m.id === menuId);
      if (menuObj) {
        const hasAnyChildSelected = menuObj.permissions.some((p) => newPermIds.includes(p.id));
        if (!hasAnyChildSelected) {
          newMenuIds = newMenuIds.filter((id) => id !== menuId);
        }
      }

      return { ...prev, permissionIds: newPermIds, menuIds: newMenuIds };
    });
  };

  // 5. NÚT "CHỌN TẤT CẢ" TẠI TỪNG MODULE
  const handleToggleAllMenu = (menu: MenuTreeDTO) => {
    const allChildIds = menu.permissions.map((p) => p.id);
    const isAllSelected = allChildIds.every((id) => formData.permissionIds.includes(id));

    setFormData((prev) => {
      let newPermIds = [...prev.permissionIds];
      let newMenuIds = [...prev.menuIds];

      if (isAllSelected) {
        newPermIds = newPermIds.filter((id) => !allChildIds.includes(id));
        newMenuIds = newMenuIds.filter((id) => id !== menu.id);
      } else {
        const missingIds = allChildIds.filter((id) => !newPermIds.includes(id));
        newPermIds = [...newPermIds, ...missingIds];
        if (!newMenuIds.includes(menu.id)) {
          newMenuIds.push(menu.id);
        }
      }

      return { ...prev, permissionIds: newPermIds, menuIds: newMenuIds };
    });
  };

  // 6. SUBMIT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) {
      return alert('⚠️ Vui lòng nhập đầy đủ Tên và Mã nhóm quyền (Slug)!');
    }

    try {
      setSubmitting(true);
      if (selectedRole) {
        await roleApi.updateRole(selectedRole.id, formData);
        alert('🎉 Đã cập nhật cấu hình nhóm quyền thành công!');
      } else {
        const newRole = await roleApi.createRole(formData);
        alert('🎉 Đã tạo nhóm quyền mới thành công!');
        setSelectedRole(newRole);
      }
      const updatedRoles = await roleApi.getRoles();
      setRoles(updatedRoles);
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-medium text-sm">Đang tải cấu hình phân quyền...</div>;
  }

  return (
    // THAY ĐỔI 1: Mở rộng container lên max-w-[1600px] để tận dụng chiều ngang màn hình lớn
    <div className="p-4 md:p-6 max-w-full w-full mx-auto space-y-4 font-sans text-slate-800">

      {/* HEADER TỐI GIẢN - COMPACT */}
      <div className="flex justify-between items-center bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-2xs">
        <div>
          <h1 className="text-lg font-black text-slate-900 uppercase tracking-wide">
            Phân quyền hệ thống (Role & Permissions)
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Cấu hình vai trò và kiểm soát quyền truy cập của nhân viên trên từng chức năng</p>
        </div>
        <button
          type="button"
          onClick={handleCreateNewClick}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <span>+</span> Thêm Nhóm Quyền
        </button>
      </div>

      {/* THAY ĐỔI 2: Chia tỉ lệ 3:9 (25% - 75%) để cột phân quyền siêu rộng */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* ================= CỘT TRÁI (3/12 - ~25%): DANH SÁCH ROLE GỌN GÀNG ================= */}
        <div className="lg:col-span-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-2 sticky top-6 max-h-[82vh] overflow-y-auto custom-scrollbar">
          <div className="flex justify-between items-center px-2 py-1.5 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Danh sách Vai trò</span>
            <span>{roles.length}</span>
          </div>

          <div className="space-y-1">
            {roles.map((role) => {
              const isActive = selectedRole?.id === role.id;
              const isAdmin = role.slug === 'ADMIN';

              return (
                <div
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`p-3 rounded-lg transition cursor-pointer flex items-center justify-between text-xs font-semibold ${isActive
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600 font-bold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-1.5">
                      {isAdmin && <span title="Mặc định" className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono">SYS</span>}
                      <span className="truncate">{role.name}</span>
                    </div>
                    <span className="block text-[10px] text-slate-400 font-mono mt-0.5 uppercase">{role.slug}</span>
                  </div>
                  {isActive && <span className="text-blue-600 font-black">→</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= CỘT PHẢI (9/12 - ~75%): FORM & BẢNG MATRIX ================= */}
        <form onSubmit={handleSubmit} className="lg:col-span-9 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">

          {/* PHẦN 1: FORM THÔNG TIN (GỌN TRONG 1 DÒNG GRID) */}
          <div className="p-4 md:p-5 bg-slate-50/70 border-b border-slate-200 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                {selectedRole ? `Đang chỉnh sửa: ${selectedRole.name}` : 'Tạo mới Nhóm Quyền'}
              </span>
              {selectedRole?.slug === 'ADMIN' && (
                <span className="text-[11px] bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded">
                  🔒 Quyền Quản trị viên tối cao (Không thể khóa/xóa)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên Nhóm Quyền *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Lễ Tân Ca Đêm"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg outline-none focus:border-blue-600 bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Mã Nhóm (Slug) *</label>
                <input
                  type="text"
                  required
                  disabled={selectedRole?.slug === 'ADMIN'}
                  placeholder="VD: NIGHT_RECEPTIONIST"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-1.5 text-xs font-mono font-bold border border-slate-300 rounded-lg outline-none focus:border-blue-600 bg-white disabled:bg-slate-100 disabled:text-slate-400 uppercase"
                />
              </div>
              <div className="md:col-span-6">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Mô tả vai trò</label>
                <input
                  type="text"
                  placeholder="VD: Phụ trách check-in, check-out và xem sơ đồ phòng ban đêm..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg outline-none focus:border-blue-600 bg-white"
                />
              </div>
            </div>
          </div>

          {/* PHẦN 2: THAY ĐỔI 3 - MATRIX TABLE DENSE (BẢNG LƯỚI PHÂN QUYỀN TRẢI NGANG) */}
          <div className="p-4 md:p-5 flex-1 max-h-[62vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-3 text-xs">
              <span className="font-bold text-slate-500 uppercase">Khối chức năng (Module)</span>
              <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/60">
                Đã gán: {formData.permissionIds.length} quyền
              </span>
            </div>

            {/* Cấu trúc Bảng Lưới Horizontal */}
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 text-xs">

              {menuTree.map((menu) => {
                const allChildIds = menu.permissions.map((p) => p.id);
                const isAllSelected = allChildIds.length > 0 && allChildIds.every((id) => formData.permissionIds.includes(id));
                const isParentChecked = formData.menuIds.includes(menu.id);

                return (
                  <div key={menu.id} className="flex flex-col md:flex-row items-stretch hover:bg-slate-50/50 transition">

                    {/* CỘT TRÁI CỦA DÒNG: Tên Menu + Nút Chọn tất cả (Chiếm ~25% độ rộng dòng) */}
                    <div className="md:w-64 shrink-0 p-3 bg-slate-50/80 border-b md:border-b-0 md:border-r border-slate-200 flex md:flex-col justify-between md:justify-center gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <span>{menu.name}</span>
                          {isParentChecked && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Đã kích hoạt hiển thị Sidebar"></span>
                          )}
                        </div>
                      </div>

                      {/* Nút Chọn Tất Cả nhỏ gọn */}
                      <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-600 hover:text-blue-600 select-none w-max">
                        <input
                          type="checkbox"
                          checked={isAllSelected}
                          onChange={() => handleToggleAllMenu(menu)}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer accent-blue-600"
                        />
                        <span>Chọn tất cả</span>
                      </label>
                    </div>

                    {/* CỘT PHẢI CỦA DÒNG: Lưới Checkbox ngang (Chiếm ~75% độ rộng dòng) */}
                    <div className="p-3 flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 items-center">
                      {menu.permissions.map((perm) => {
                        const isChecked = formData.permissionIds.includes(perm.id);

                        return (
                          <label
                            key={perm.id}
                            onClick={() => handleTogglePermission(menu.id, perm.id)}
                            className={`flex items-center gap-2 p-2 rounded border transition cursor-pointer select-none ${isChecked
                                ? 'bg-blue-50/60 border-blue-300 text-blue-900 font-bold'
                                : 'bg-white border-transparent hover:border-slate-200 text-slate-600'
                              }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => { }}
                              className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer accent-blue-600 shrink-0"
                            />
                            <span className="truncate leading-tight text-xs">{perm.name}</span>
                          </label>
                        );
                      })}
                    </div>

                  </div>
                );
              })}

            </div>
          </div>

          {/* PHẦN 3: FOOTER TỐI GIẢN */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs shrink-0">
            <span className="text-slate-400 italic">
              * Tích chọn ít nhất 1 quyền con sẽ tự động bật hiển thị Menu cha tương ứng.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => selectedRole && handleSelectRole(selectedRole)}
                disabled={submitting}
                className="px-4 py-1.5 bg-white border border-slate-300 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold transition"
              >
                Khôi phục
              </button>
              <button
                type="submit"
                disabled={submitting || selectedRole?.slug === 'ADMIN'}
                className="px-6 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-2xs transition disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>

        </form>
      </div>

    </div>
  );
}