export interface RoomTypeAvailability {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  bedDescription: string;
  sizeSqm: number;
  description: string;
  availableRoomsCount: number;

  thumbnailUrl: string;
  totalNights: number;
  totalPrice: number;
  amenities: { id: number; name: string; iconUrl: string }[];

}