import { fetchClient } from '@/core/fetchClient';
import { AmenityResponse } from '../types';

export const getAllAmenities = async (): Promise<AmenityResponse[]> => {
    const response = await fetchClient('/admin/amenities', {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách tiện ích từ hệ thống');
    }

    return response.json();
};