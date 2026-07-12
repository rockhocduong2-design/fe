import { fetchClient } from '@/core/fetchClient';
import { MenuTreeDTO, RoleDTO, RoleRequestDTO } from '../types/role.types';

export const roleApi = {
    getRoles: async (): Promise<RoleDTO[]> => {
        const res = await fetchClient('/admin/roles', { method: 'GET' });
        if (!res.ok) throw new Error('Không thể tải danh sách nhóm quyền!');
        return res.json();
    },

    getMenuTree: async (): Promise<MenuTreeDTO[]> => {
        const res = await fetchClient('/admin/roles/menus/tree', { method: 'GET' });
        if (!res.ok) throw new Error('Không thể tải cây phân quyền!');
        return res.json();
    },

    createRole: async (data: RoleRequestDTO): Promise<RoleDTO> => {
        const res = await fetchClient('/admin/roles', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Lỗi khi tạo nhóm quyền mới!');
        return res.json();
    },

    updateRole: async (id: number, data: RoleRequestDTO): Promise<RoleDTO> => {
        const res = await fetchClient(`/admin/roles/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Lỗi khi cập nhật nhóm quyền!');
        return res.json();
    }
};