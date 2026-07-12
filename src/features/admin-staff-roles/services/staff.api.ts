import { fetchClient } from '@/core/fetchClient';
import { StaffDTO, CreateStaffRequest } from '../types/staff.types';
// 1. Types khớp với DTO Backend


// 2. Service gọi API Nhân sự
export const staffApi = {
    getStaffList: async (): Promise<StaffDTO[]> => {
        const res = await fetchClient('/admin/staff', { method: 'GET' });
        if (!res.ok) throw new Error('Không thể tải danh sách nhân viên!');
        return res.json();
    },

    createStaff: async (data: CreateStaffRequest): Promise<StaffDTO> => {
        const res = await fetchClient('/admin/staff', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(errText || 'Lỗi khi tạo tài khoản nhân viên!');
        }
        return res.json();
    },

    updateStaffRole: async (staffId: number, roleId: number): Promise<string> => {
        const res = await fetchClient(`/admin/staff/${staffId}/role`, {
            method: 'PUT',
            body: JSON.stringify({ roleId }),
        });
        if (!res.ok) throw new Error('Lỗi khi cập nhật vai trò nhân viên!');
        return res.text();
    }
};