import { fetchClient } from '@/core/fetchClient';
import { Room } from '../types';

export const getAllRooms = async (): Promise<Room[]> => {
    const response = await fetchClient('/admin/rooms', {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách phòng vật lý');
    }

    return response.json();
};

export const updateRoomStatus = async (
    id: number,
    status: string
): Promise<Room> => {
    const response = await fetchClient(`/admin/rooms/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ physicalStatus: status }),
    });

    if (!response.ok) {
        throw new Error('Không thể cập nhật trạng thái dọn dẹp/bảo trì');
    }

    return response.json();
};