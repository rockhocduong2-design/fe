'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { roomGridApi } from '@/features/admin-room-grid/services/roomGrid.api';
import { RoomGridResponseDTO, RoomGridItemDTO, RoomStatusColor } from '@/features/admin-room-grid/types/roomGrid.types';
import RoomDetailModal from '@/features/admin-room-grid/components/RoomDetailModal';

export default function RoomGridPage() {
  const [data, setData] = useState<RoomGridResponseDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // State lọc & tìm kiếm
  const [statusFilter, setStatusFilter] = useState<string>('ALL'); // ALL | CLEAN | OCCUPIED | DIRTY | REPAIR
  const [floorFilter, setFloorFilter] = useState<string>('ALL');   // ALL | 1 | 2 ...
  const [keyword, setKeyword] = useState<string>('');
  
  // State modal
  const [selectedRoom, setSelectedRoom] = useState<RoomGridItemDTO | null>(null);

  // 1. Tải dữ liệu từ Backend
  const loadRoomGrid = async () => {
    try {
      setLoading(true);
      const res = await roomGridApi.getRoomGrid();
      setData(res);
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoomGrid();
  }, []);

  // 2. Lấy danh sách các Tầng có trong hệ thống để làm dropdown lọc
  const availableFloors = useMemo(() => {
    if (!data?.rooms) return [];
    const floors = new Set(data.rooms.map((r) => r.floor));
    return Array.from(floors).sort((a, b) => a - b);
  }, [data]);

  // 3. Logic lọc phòng theo Trạng thái, Tầng và Từ khóa
  const filteredRooms = useMemo(() => {
    if (!data?.rooms) return [];
    return data.rooms.filter((room) => {
      const matchStatus = statusFilter === 'ALL' || room.statusColor === statusFilter;
      const matchFloor = floorFilter === 'ALL' || room.floor.toString() === floorFilter;
      const matchKeyword =
        !keyword.trim() ||
        room.roomNumber.toLowerCase().includes(keyword.toLowerCase()) ||
        (room.currentGuestName && room.currentGuestName.toLowerCase().includes(keyword.toLowerCase())) ||
        room.roomTypeName.toLowerCase().includes(keyword.toLowerCase());

      return matchStatus && matchFloor && matchKeyword;
    });
  }, [data, statusFilter, floorFilter, keyword]);

  // 4. Gom nhóm phòng đã lọc theo Tầng (Group by Floor)
  const roomsGroupedByFloor = useMemo(() => {
    const groups: { [key: number]: RoomGridItemDTO[] } = {};
    filteredRooms.forEach((room) => {
      if (!groups[room.floor]) groups[room.floor] = [];
      groups[room.floor].push(room);
    });
    return groups;
  }, [filteredRooms]);

  // Helper trả về màu nền & viền của thẻ phòng (Card Styling)
  const getRoomCardStyle = (status: RoomStatusColor) => {
    switch (status) {
      case 'CLEAN':
        return 'bg-emerald-600 text-white border-b-4 border-emerald-800 hover:bg-emerald-500 shadow-md';
      case 'OCCUPIED':
        return 'bg-blue-600 text-white border-b-4 border-blue-800 hover:bg-blue-500 shadow-md';
      case 'DIRTY':
        return 'bg-amber-500 text-white border-b-4 border-amber-700 hover:bg-amber-400 shadow-md';
      case 'REPAIR':
        return 'bg-rose-600 text-white border-b-4 border-rose-800 hover:bg-rose-500 shadow-md animate-pulse';
    }
  };

  // Helper viết tắt Tên loại phòng cho vừa vặn ô thẻ
  const getShortRoomType = (fullName: string) => {
    if (fullName.includes('Standard') || fullName.includes('Tiêu chuẩn')) return 'STD (Standard)';
    if (fullName.includes('Deluxe')) return 'DLX (Deluxe)';
    if (fullName.includes('Suite') || fullName.includes('Tổng thống')) return 'SUI (Suite)';
    if (fullName.includes('VIP')) return 'VIP Room';
    return fullName.split(' ')[0]; // Lấy từ đầu tiên nếu không khớp
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500 font-bold text-sm animate-pulse">Đang tải sơ đồ phòng trực tuyến...</div>;
  }

  return (
    <div className="p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-5 font-sans text-slate-800">
      
      {/* HEADER & NÚT LÀM MỚI */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-2xs gap-4">
        <div>
          <h1 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <span>🗺️ Sơ đồ quản lý phòng khách sạn</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Theo dõi thời gian thực trạng thái buồng phòng, khách lưu trú và bảo trì</p>
        </div>
        <button
          onClick={loadRoomGrid}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <span>🔄</span> Làm mới dữ liệu
        </button>
      </div>

      {/* STATS & QUICK FILTER BAR (THANH THỐNG KÊ KÊM LỌC NHANH) */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap gap-2 items-center justify-between text-xs font-bold">
        <div className="flex flex-wrap gap-2">
          
          {/* Tất cả */}
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'ALL' ? 'bg-slate-800 text-white border-slate-900 shadow-xs font-black' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>Tất cả</span>
            <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">{data?.stats.totalAll || 0}</span>
          </button>

          {/* Sạch */}
          <button
            onClick={() => setStatusFilter('CLEAN')}
            className={`px-3.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'CLEAN' ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs font-black' : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <span>🟢 Sạch (Sẵn sàng)</span>
            <span className="bg-black/10 px-1.5 py-0.5 rounded text-[10px]">{data?.stats.totalClean || 0}</span>
          </button>

          {/* Đang ở */}
          <button
            onClick={() => setStatusFilter('OCCUPIED')}
            className={`px-3.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'OCCUPIED' ? 'bg-blue-600 text-white border-blue-700 shadow-xs font-black' : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
            }`}
          >
            <span>🔵 Đang có khách</span>
            <span className="bg-black/10 px-1.5 py-0.5 rounded text-[10px]">{data?.stats.totalOccupied || 0}</span>
          </button>

          {/* Bẩn */}
          <button
            onClick={() => setStatusFilter('DIRTY')}
            className={`px-3.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'DIRTY' ? 'bg-amber-500 text-white border-amber-600 shadow-xs font-black' : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span>🟡 Chưa dọn</span>
            <span className="bg-black/10 px-1.5 py-0.5 rounded text-[10px]">{data?.stats.totalDirty || 0}</span>
          </button>

          {/* Sửa chữa */}
          <button
            onClick={() => setStatusFilter('REPAIR')}
            className={`px-3.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'REPAIR' ? 'bg-rose-600 text-white border-rose-700 shadow-xs font-black' : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <span>🔴 Đang sửa</span>
            <span className="bg-black/10 px-1.5 py-0.5 rounded text-[10px]">{data?.stats.totalRepair || 0}</span>
          </button>

        </div>

        {/* Lọc theo Tầng & Tìm kiếm */}
        <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-bold text-slate-700 outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="ALL">Tất cả tầng</option>
            {availableFloors.map((fl) => (
              <option key={fl} value={fl.toString()}>Tầng {fl}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Tìm số phòng, tên khách..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-medium outline-none focus:border-blue-600 w-full md:w-48"
          />
        </div>
      </div>

      {/* GRID SECTION GOM NHÓM THEO TẦNG */}
      <div className="space-y-6">
        {Object.keys(roomsGroupedByFloor).length === 0 ? (
          <div className="bg-white p-12 text-center text-slate-400 font-medium rounded-xl border border-slate-200 text-xs">
            Không tìm thấy phòng nào khớp với điều kiện lọc!
          </div>
        ) : (
          Object.keys(roomsGroupedByFloor)
            .sort((a, b) => Number(a) - Number(b))
            .map((floorStr) => {
              const floorNum = Number(floorStr);
              const floorRooms = roomsGroupedByFloor[floorNum];

              return (
                <div key={floorNum} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                  
                  {/* Tiêu đề tầng */}
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <span className="bg-slate-900 text-white font-black text-xs px-2.5 py-1 rounded">
                      TẦNG {floorNum}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      ({floorRooms.length} phòng)
                    </span>
                  </div>

                  {/* Lưới các phòng trong tầng */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                    {floorRooms.map((room) => {
                      const cardStyle = getRoomCardStyle(room.statusColor);
                      const shortType = getShortRoomType(room.roomTypeName);

                      return (
                        <div
                          key={room.roomId}
                          onClick={() => setSelectedRoom(room)}
                          className={`p-3 rounded-xl transition-all duration-200 cursor-pointer flex flex-col justify-between h-28 select-none ${cardStyle}`}
                        >
                          {/* Dòng trên: Số phòng + Icon */}
                          <div className="flex justify-between items-start">
                            <span className="text-xl font-black tracking-tight leading-none">
                              {room.roomNumber}
                            </span>
                            <span className="text-sm">
                              {room.statusColor === 'CLEAN' && '✔'}
                              {room.statusColor === 'OCCUPIED' && '👤'}
                              {room.statusColor === 'DIRTY' && '🧹'}
                              {room.statusColor === 'REPAIR' && '⚠️'}
                            </span>
                          </div>

                          {/* Dòng giữa: Hạng phòng viết tắt */}
                          <div className="my-1">
                            <span className="text-[10px] font-bold opacity-90 uppercase tracking-wider block truncate">
                              {shortType}
                            </span>
                          </div>

                          {/* Dòng dưới: Thông tin phụ (Tên khách / Ghi chú) */}
                          <div className="pt-1.5 border-t border-white/20 text-[11px] font-extrabold truncate">
                            {room.statusColor === 'OCCUPIED' && (
                              <span className="truncate block" title={room.currentGuestName || ''}>
                                {room.currentGuestName || 'Khách ở'}
                              </span>
                            )}
                            {room.statusColor === 'REPAIR' && (
                              <span className="truncate block text-rose-200 italic" title={room.exceptionNote || ''}>
                                "{room.exceptionNote || 'Lỗi'}"
                              </span>
                            )}
                            {room.statusColor === 'DIRTY' && (
                              <span className="text-amber-100">Cần dọn dẹp</span>
                            )}
                            {room.statusColor === 'CLEAN' && (
                              <span className="text-emerald-100">Sẵn sàng</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              );
            })
        )}
      </div>

      {/* MODAL CHI TIẾT PHÒNG KHI CLICK */}
      {selectedRoom && (
        <RoomDetailModal
          room={selectedRoom}
          onClose={() => setSelectedRoom(null)}
        />
      )}

    </div>
  );
}