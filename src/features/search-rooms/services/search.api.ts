import { RoomTypeAvailability } from '../types';
import { fetchClient } from '@/core/fetchClient';

export const fetchRoomAvailability = async (params: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children?: number;
}): Promise<RoomTypeAvailability[]> => {
    const searchParams = new URLSearchParams({
        checkIn: params.checkIn,
        checkOut: params.checkOut,
        adults: params.adults.toString(),
    });

    if (typeof params.children === 'number') {
        searchParams.set('children', params.children.toString());
    }

    const response = await fetchClient(`/public/room-types/search/availability?${searchParams.toString()}`, {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error('Không thể kết nối đến máy chủ hệ thống hoặc API gặp sự cố.');
    }

    return response.json();
};