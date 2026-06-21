import { useState } from 'react';
import { RoomTypeAvailability } from '../types';
import { fetchRoomAvailability } from '../services/search.api';

export function useSearch() {
    const [rooms, setRooms] = useState<RoomTypeAvailability[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [apiError, setApiError] = useState<string>('');
    const [hasSearched, setHasSearched] = useState<boolean>(false);

    const searchRooms = async (filter: {
        checkIn: string;
        checkOut: string;
        adults: number;
        children: number;
    }) => {
        setLoading(true);
        setApiError('');
        setHasSearched(true);
        setRooms([]);

        try {
            const data = await fetchRoomAvailability({
                checkIn: filter.checkIn,
                checkOut: filter.checkOut,
                adults: filter.adults,
            });
            setRooms(data);
        } catch (err: any) {
            setApiError(err.message || 'Hệ thống đang bảo trì, vui lòng thử lại sau ít phút.');
        } finally {
            setLoading(false);
        }
    };

    return { rooms, loading, apiError, hasSearched, searchRooms };
}