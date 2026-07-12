export interface BookingSummaryResponseDTO {
  id: number;
  bookingCode: string;
  guestFullName: string;
  guestPhone: string;
  guestEmail: string;
  checkInDate: string; 
  checkOutDate: string;
  totalRooms: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  createdAt: string;
}

export interface SpringPageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number; // Trang hiện tại (0-indexed bên Java)
  first: boolean;
  last: boolean;
}

export interface BookingFilterParams {
  keyword?: string;
  status?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface BookingGuestRequestDTO {
  idCardNumber: string;
  firstName: string;
  lastName: string;
  gender: 'male' | 'female' | 'other';
  dob: string; 
  nationality: string;
  address?: string;
  roomId: number;
}

export interface RoomAssignmentDTO {
  bookingRoomId: number; 
  roomId: number;       
}

export interface CheckInRequestDTO {
  roomAssignments: RoomAssignmentDTO[];
  guests: BookingGuestRequestDTO[];
  isDeclaredToPolice: boolean;
}

export interface CheckOutRequestDTO {
  paymentMethod: 'CASH' | 'TRANSFER' | 'VNPAY' | string;
  note?: string;
}

export interface PhysicalRoomDTO {
  id: number;
  roomNumber: string;
  floor: number;
  physicalStatus: string; 
  roomTypeId: number;
  roomTypeName: string;
}



export interface AddServiceRequestDTO {
  serviceId: number;
  quantity: number;
}

export interface CatalogServiceDTO {
  id: number;
  name: string;
  price: number;
  unit?: string;
}


export interface BookingRoomDetailDTO {
  id: number;          
  roomTypeId: number;   
  roomTypeName?: string; 
  roomId?: number;       
  roomNumber?: string;   
  price: number;
}

export interface BookingGuestDetailDTO {
  id?: number;
  idCardNumber: string;
  firstName: string;
  lastName: string;
  gender?: string;
  dob?: string;
  nationality?: string;
  address?: string;
  roomId?: number;               
  isDeclaredToPolice?: boolean; 
}

export interface BookingServiceDetailDTO {
  id?: number;
  serviceId: number;
  serviceName?: string;
  quantity: number;
  price: number;
  roomId?: number; 
}

export interface BookingDetailDTO {
  id: number;
  bookingCode: string;
  guestFirstName: string;  
  guestLastName: string;  
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  paidAmount: number;
  paymentStatus?: string;
  status: string;
  note?: string;
  createdAt?: string;
  updatedAt?: string;

  rooms: BookingRoomDetailDTO[];      
  guests?: BookingGuestDetailDTO[];   
  services?: BookingServiceDetailDTO[]; 
}

