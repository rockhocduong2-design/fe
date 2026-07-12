import { fetchClient } from '@/core/fetchClient';
import { RoomGridResponseDTO } from '../types/roomGrid.types';

export const roomGridApi = {
    getRoomGrid: async (): Promise<RoomGridResponseDTO> => {
        const res = await fetchClient('/admin/rooms/grid', { method: 'GET' });
        if (!res.ok) throw new Error('Không thể tải dữ liệu sơ đồ phòng!');
        return res.json();
    },
};