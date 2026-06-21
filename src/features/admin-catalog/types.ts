export interface RoomType {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  bedDescription: string;
  sizeSqm: number;
  description: string;
  // Các trường tiện ích/hình ảnh có thể thêm sau dựa theo API thực tế
}

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  physicalStatus: 'clean' | 'dirty' | 'maintenance'; 
  roomTypeId: number;
  roomTypeName?: string; // Tên hiển thị kèm theo để Admin dễ nhìn
}

export interface UpdateRoomStatusRequest {
  physicalStatus: string;
}