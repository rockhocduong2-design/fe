import { fetchClient } from '@/core/fetchClient';
import { ServiceResponse } from '../types';

export const getAllServices = async (): Promise<ServiceResponse[]> => {
    const response = await fetchClient('/admin/services', {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách dịch vụ từ hệ thống');
    }

    return response.json();
};