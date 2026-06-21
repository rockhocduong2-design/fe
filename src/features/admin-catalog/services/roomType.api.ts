import { fetchClient } from '@/core/fetchClient';
import { RoomType } from '../types';

// Hàm lấy danh sách loại phòng
export const getAllRoomTypes = async (): Promise<RoomType[]> => {
    // Gọi endpoint /room-types (fetchClient đã có sẵn base URL /api/v1)
    const response = await fetchClient('/room-types', {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách loại phòng');
    }

    return response.json();
};

export const createRoomType = async (
    data: Omit<RoomType, 'id'>
): Promise<RoomType> => {
    const response = await fetchClient('/admin/room-types', {
        method: 'POST',
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Lỗi khi tạo loại phòng mới');
    }

    return response.json();
};