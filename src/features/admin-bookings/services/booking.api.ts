import { fetchClient } from '@/core/fetchClient';
import {
    BookingSummaryResponseDTO,
    SpringPageResponse,
    BookingFilterParams,
    BookingDetailDTO,
    PhysicalRoomDTO,
    CheckInRequestDTO,
    CheckOutRequestDTO,
    CatalogServiceDTO,
    AddServiceRequestDTO
} from '../types/booking.types';

export const bookingApi = {
    getAdminBookings: async (params: BookingFilterParams = {}):
        Promise<SpringPageResponse<BookingSummaryResponseDTO>> => {
        const { keyword = '', status = '', page = 0, size = 10, sort = 'id' } = params;

        const queryParams = new URLSearchParams({
            keyword: keyword,
            status: status,
            page: page.toString(),
            size: size.toString(),
            sort: sort,
        });
        const endpoint = `/admin/bookings?${queryParams.toString()}`;
        const response = await fetchClient(endpoint, {
            method: 'GET',
        });

        if (!response.ok) {
            throw new Error(`Lỗi HTTP: ${response.status}`);
        }

        const data: SpringPageResponse<BookingSummaryResponseDTO> = await response.json();
        return data;
    },

    getBookingDetail: async (id: number): Promise<BookingDetailDTO> => {
        const response = await fetchClient(`/admin/bookings/${id}`, { method: 'GET' });
        if (!response.ok) throw new Error('Không thể tải chi tiết đơn đặt phòng!');
        return await response.json();
    },

    getCleanRooms: async (): Promise<PhysicalRoomDTO[]> => {
        const response = await fetchClient('/admin/rooms/available?status=clean');
        if (!response.ok) throw new Error('Không tải được danh sách phòng sạch!');
        return await response.json();
    },

    checkInBooking: async (bookingId: number, payload: CheckInRequestDTO): Promise<any> => {
        const response = await fetchClient(`/admin/bookings/${bookingId}/check-in`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Lỗi hệ thống khi thực hiện Check-in!');
        }
        return await response.json();
    },
    checkOutBooking: async (bookingId: number, payload: CheckOutRequestDTO): Promise<any> => {
        const response = await fetchClient(`/admin/bookings/${bookingId}/check-out`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Lỗi hệ thống khi thực hiện Check-out!');
        }
        return await response.json();
    },
    getCatalogServices: async (): Promise<CatalogServiceDTO[]> => {
        const response = await fetchClient(`/admin/services`, { method: 'GET' });
        if (!response.ok) throw new Error('Không thể tải danh mục dịch vụ!');
        const data = await response.json();
        return Array.isArray(data) ? data : (data.content || []);
    },

    addServiceToBooking: async (bookingId: number, payload: AddServiceRequestDTO): Promise<any> => {
        const response = await fetchClient(`/admin/bookings/${bookingId}/services`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Lỗi hệ thống khi thêm dịch vụ!');
        }
        return await response.json();
    },
};