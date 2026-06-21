import { fetchClient } from '@/core/fetchClient';
import { CustomerResponse } from '../types';

export const getAllCustomers = async (): Promise<CustomerResponse[]> => {
    const response = await fetchClient('/admin/customers', {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách khách hàng từ hệ thống');
    }

    return response.json();
};

export const changeCustomerStatus = async (id: number, newStatus: string): Promise<string> => {
    // Gửi request PUT kèm query parameter ?newStatus=...
    const response = await fetchClient(`/admin/customers/${id}/status?newStatus=${newStatus}`, {
        method: 'PUT',
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Lỗi hệ thống');
        throw new Error(errorText || 'Không thể thay đổi trạng thái khách hàng.');
    }

    // Backend trả về ResponseEntity<String> nên ta dùng response.text()
    return response.text();
};