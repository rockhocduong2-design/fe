import { RoomTypeAvailability } from '../types';

export const fetchRoomAvailability = async (params: {
    checkIn: string;
    checkOut: string;
    adults: number;
}): Promise<RoomTypeAvailability[]> => {
    const baseUrl = 'http://localhost:8080/api/v1/room-types/search/availability';
    const urlWithParams = `${baseUrl}?checkIn=${params.checkIn}&checkOut=${params.checkOut}&adults=${params.adults}`;

    const response = await fetch(urlWithParams, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error('Không thể kết nối đến máy chủ hệ thống hoặc API gặp sự cố.');
    }

    return response.json();
};