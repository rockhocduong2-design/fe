import { fetchClient } from '@/core/fetchClient';
import { PublicRoomTypeDetail } from '../types'; 

// Hàm lấy chi tiết phòng bằng slug
export const getRoomTypeBySlug = async (slug: string): Promise<PublicRoomTypeDetail> => {
    const response = await fetchClient(`/public/room-types/${slug}`, {
        method: 'GET',
    });
    
    if (!response.ok) {
        throw new Error('Không tìm thấy thông tin hạng phòng này!');
    }
    
    return response.json();
};