import { fetchClient } from '@/core/fetchClient';
import { CreateEmployeeRequest, CreateRoleRequest, RoleResponse, StaffResponse } from '../types';

export const createEmployee = async (data: CreateEmployeeRequest): Promise<string> => {
    const response = await fetchClient('/admin/users', {
        method: 'POST',
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Lỗi hệ thống');
        throw new Error(errorText || 'Không thể tạo tài khoản nhân viên mới.');
    }

    // Vì @PostMapping trong AdminUserController trả về ResponseEntity<String>
    return response.text();
};

export const getAllRoles = async (): Promise<RoleResponse[]> => {
    const response = await fetchClient('/admin/users/roles', { method: 'GET' });
    if (!response.ok) throw new Error('Không thể tải danh sách quyền');
    return response.json();
};

// Hàm 3: Lấy danh sách toàn bộ nhân sự
export const getAllStaffs = async (): Promise<StaffResponse[]> => {
    const response = await fetchClient('/admin/users', { method: 'GET' });
    if (!response.ok) throw new Error('Không thể tải danh sách nhân sự');
    return response.json();
};

export const createRole = async (data: CreateRoleRequest): Promise<string> => {
  const response = await fetchClient('/admin/users/roles', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Lỗi hệ thống');
    throw new Error(errorText || 'Không thể tạo nhóm quyền mới.');
  }

  return response.text();
};