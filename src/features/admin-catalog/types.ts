
export interface AdminRoomTypeSummary {
  id: number;
  code: string;
  name: string;
  slug: string;
  basePrice: number;
  maxAdults: number;       
  maxChildren: number;
  sizeSqm: number;
  status: string | null;    
  thumbnail: string | null; 
}

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  physicalStatus: 'clean' | 'dirty' | 'maintenance'; 
  roomTypeId: number;
  roomTypeName?: string; 
}

export interface RoomImageDTO {
  id: number;
  imageUrl: string;
  isThumbnail: boolean;
  sortOrder: number;
}

export interface AdminRoomTypeDetail {
  id: number;
  code: string;
  name: string;
  slug: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  bedDescription: string;
  sizeSqm: number;
  description: string | null;
  status: string | null;
  imageUrls: RoomImageDTO[]; 
  amenityIds?: number[];
}

export interface UpdateRoomTypePayload {
  name: string;
  slug: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  bedDescription: string;
  sizeSqm: number;
  description: string;
  status: string;
  amenityIds?: number[];
}

export interface UpdateRoomStatusRequest {
  physicalStatus: string;
}

export interface UpdateRoomImagePayload {
  isThumbnail: boolean;
  sortOrder: number;
}