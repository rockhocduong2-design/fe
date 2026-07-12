export type ExceptionStatus = 'BROKEN' | 'MISSING';

export interface ExceptionResponseDTO {
  id: number;
  roomId: number;
  roomNumber: string;
  amenityId: number;
  amenityName: string;
  status: ExceptionStatus;
  note: string;
  reportedAt: string;
  resolvedAt: string | null;
  isResolved: boolean;
}

export interface CreateExceptionRequest {
  roomId: number;
  amenityId: number;
  status: ExceptionStatus;
  note: string;
}

// Option ngắn gọn cho Dropdown trong Modal báo cáo
export interface SimpleRoomOption {
  id: number;
  roomNumber: string;
}

export interface SimpleAmenityOption {
  id: number;
  name: string;
}