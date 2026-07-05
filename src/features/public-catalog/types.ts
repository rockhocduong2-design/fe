export interface PublicAmenityDTO {
    id: number;
    name: string;
    iconUrl: string;
}

export interface PublicRoomTypeSummary {
    id: number;
    name: string;
    slug: string;
    basePrice: number;
    maxAdults: number;
    maxChildren: number;
    bedDescription: string;
    sizeSqm: number;
    description: string;
    thumbnailUrl: string | null;
    amenities: PublicAmenityDTO[];
}

export interface PublicRoomImageDTO {
    id: number;
    imageUrl: string; 
    isPrimary?: boolean; 
}

export interface PublicRoomTypeDetail {
    id: number;
    name: string;
    slug: string;
    basePrice: number;
    maxAdults: number;
    maxChildren: number;
    bedDescription: string;
    sizeSqm: number;
    description: string;
    images: PublicRoomImageDTO[];
    amenities: PublicAmenityDTO[];
}

