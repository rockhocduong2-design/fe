import { fetchClient } from '@/core/fetchClient';
import { 
  ExceptionResponseDTO, 
  CreateExceptionRequest, 
  SimpleRoomOption, 
  SimpleAmenityOption 
} from '../types/exception.types';

export const exceptionApi = {
  // 1. Lấy danh sách sự cố (có bộ lọc unresolvedOnly)
  getExceptions: async (unresolvedOnly: boolean = true): Promise<ExceptionResponseDTO[]> => {
    const res = await fetchClient(`/admin/exceptions?unresolvedOnly=${unresolvedOnly}`, {
      method: 'GET',
    });
    if (!res.ok) throw new Error('Không thể tải danh sách sự cố!');
    return res.json();
  },

  // 2. Tạo báo cáo sự cố mới
  createException: async (data: CreateExceptionRequest): Promise<{ message: string }> => {
    const res = await fetchClient('/admin/exceptions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Lỗi khi tạo báo cáo sự cố!');
    }
    return res.json();
  },

  // 3. Đánh dấu đã xử lý
  resolveException: async (id: number): Promise<{ message: string }> => {
    const res = await fetchClient(`/admin/exceptions/${id}/resolve`, {
      method: 'PUT',
    });
    if (!res.ok) throw new Error('Lỗi khi cập nhật trạng thái sự cố!');
    return res.json();
  },

  // 4. [Helper] Lấy danh sách Phòng vật lý cho Dropdown Modal
  getRoomsForDropdown: async (): Promise<SimpleRoomOption[]> => {
    const res = await fetchClient('/admin/rooms', { method: 'GET' });
    if (!res.ok) return [];
    const data = await res.json();
    // Tự động map theo cấu trúc trả về của API phòng
    return Array.isArray(data) ? data.map((r: any) => ({ id: r.id, roomNumber: r.roomNumber || r.name })) : [];
  },

  // 5. [Helper] Lấy danh sách Tiện nghi cho Dropdown Modal
  getAmenitiesForDropdown: async (): Promise<SimpleAmenityOption[]> => {
    const res = await fetchClient('/admin/amenities', { method: 'GET' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.map((a: any) => ({ id: a.id, name: a.name })) : [];
  }
};