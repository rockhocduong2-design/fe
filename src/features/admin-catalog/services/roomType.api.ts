import { fetchClient } from '@/core/fetchClient';
import { AdminRoomTypeDetail, AdminRoomTypeSummary, UpdateRoomTypePayload } from '../types';

export const getAllRoomTypesForAdmin = async (): Promise<AdminRoomTypeSummary[]> => {
  const response = await fetchClient('/admin/room-types', {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Lỗi khi tải danh sách loại phòng');
  }

  return response.json();
};


export const getRoomTypeByIdForAdmin = async (id: number | string): Promise<AdminRoomTypeDetail> => {
  const response = await fetchClient(`/admin/room-types/${id}`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Không thể tải thông tin chi tiết loại phòng này!');
  }

  return response.json();
};

export const createRoomTypeForAdmin = async (formData: FormData): Promise<AdminRoomTypeDetail> => {
  const response = await fetchClient('/admin/room-types', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Thêm hạng phòng mới thất bại!');
  }

  return response.json();
};

export const deleteRoomTypeForAdmin = async (id: number | string): Promise<void> => {
    const response = await fetchClient(`/admin/room-types/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        const errorText = await response.text(); 
        throw new Error(errorText || 'Xóa hạng phòng thất bại!');
    }
};

export const updateRoomTypeForAdmin = async (
  id: number | string,
  payload: UpdateRoomTypePayload
): Promise<AdminRoomTypeDetail> => {
  const response = await fetchClient(`/admin/room-types/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Cập nhật loại phòng thất bại!');
  }

  return response.json();
};





export const addRoomTypeImage = async (
  roomTypeId: number | string,
  imageFile: File,
  isThumbnail: boolean = false,
  sortOrder: number = 0
): Promise<string> => {
  const formData = new FormData();
  formData.append('image', imageFile); 
  formData.append('isThumbnail', String(isThumbnail)); 
  formData.append('sortOrder', String(sortOrder)); 

  const response = await fetchClient(`/admin/room-types/${roomTypeId}/images`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Tải ảnh lên hệ thống thất bại!');
  }

  return response.text(); 
};

export const updateRoomTypeImage = async (
  roomTypeId: number | string,
  imageId: number,
  payload: { isThumbnail: boolean; sortOrder: number }
): Promise<string> => {
  const response = await fetchClient(`/admin/room-types/${roomTypeId}/images/${imageId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload), 
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Cập nhật thuộc tính ảnh thất bại!');
  }

  return response.text(); 
};

export const deleteRoomTypeImage = async (
  roomTypeId: number | string,
  imageId: number
): Promise<string> => {
  const response = await fetchClient(`/admin/room-types/${roomTypeId}/images/${imageId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Xóa hình ảnh thất bại!');
  }

  return response.text(); 
};