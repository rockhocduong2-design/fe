import { fetchClient } from '@/core/fetchClient';
import { CreateDynamicPriceRequest, DynamicPriceResponse, RoomTypeOption } from '../types';

export const getAllDynamicPrices = async (): Promise<DynamicPriceResponse[]> => {
    const response = await fetchClient('/admin/dynamic-prices', {
        method: 'GET',
    });
    if (!response.ok) throw new Error('Lỗi khi tải danh sách giá linh hoạt');
    return response.json();
};

export const createDynamicPrice = async (data: CreateDynamicPriceRequest): Promise<string> => {
    const response = await fetchClient('/admin/dynamic-prices', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Lỗi hệ thống');
        throw new Error(errorText || 'Không thể tạo cấu hình giá mới.');
    }
    return response.text();
};

// Gọi ké API Public để lấy danh sách Loại Phòng đổ vào Form Select
export const getRoomTypesForSelect = async (): Promise<RoomTypeOption[]> => {
    const response = await fetchClient('/room-types', { method: 'GET' });
    if (!response.ok) throw new Error('Không thể tải danh sách loại phòng');
    return response.json();
};