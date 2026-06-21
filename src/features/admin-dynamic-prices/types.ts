export interface DynamicPriceResponse {
  id: number;
  roomTypeId: number;
  roomTypeName: string;
  startDate: string;
  endDate: string;
  price: number;
  description: string;
}

export interface CreateDynamicPriceRequest {
  roomTypeId: number;
  startDate: string;
  endDate: string;
  price: number;
  description: string;
}

export interface RoomTypeOption {
  id: number;
  name: string;
}