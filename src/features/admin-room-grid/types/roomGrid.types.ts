export type RoomStatusColor = 'CLEAN' | 'OCCUPIED' | 'DIRTY' | 'REPAIR';

export interface RoomGridItemDTO {
    roomId: number;
    roomNumber: string;
    floor: number;
    roomTypeName: string;
    statusColor: RoomStatusColor;
    currentBookingId: number | null;
    currentGuestName: string | null;
    checkOutDate: string | null;
    exceptionNote: string | null;
}

export interface RoomGridStatsDTO {
    totalAll: number;
    totalClean: number;
    totalOccupied: number;
    totalDirty: number;
    totalRepair: number;
}

export interface RoomGridResponseDTO {
    stats: RoomGridStatsDTO;
    rooms: RoomGridItemDTO[];
}