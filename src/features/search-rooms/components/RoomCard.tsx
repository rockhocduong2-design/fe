'use client';

import React from 'react';
import { RoomTypeAvailability } from '../types';

interface RoomCardProps {
  room: RoomTypeAvailability;
}

export default function RoomCard({ room }: RoomCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col md:flex-row transition hover:shadow-lg mb-6">

      {/* Khung ảnh đại diện tạm thời (Sau này map chuỗi ảnh từ CSDL vào đây) */}
      <div className="md:w-1/3 bg-slate-100 h-48 md:h-auto flex items-center justify-center text-gray-400 font-medium border-r border-gray-100 p-4">
        <img
          src={room.thumbnailUrl}
          alt={room.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Mẹo nhỏ: Nếu link ảnh bị chết, tự động thế bằng ảnh mặc định
            e.currentTarget.src = 'https://placehold.co/600x400?text=Chua+Co+Anh';
          }}
        />
      </div>

      {/* Nội dung chi tiết phòng */}
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-4">
            <h3 className="text-xl font-bold text-gray-800 hover:text-blue-600 transition cursor-pointer">
              {room.name}
            </h3>
            <span className="bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0">
              Còn {room.availableRoomsCount} phòng trống
            </span>
          </div>

          <p className="text-gray-500 text-sm mt-2 line-clamp-2">
            {room.description}
          </p>

          {/* Thông số kỹ thuật của phòng dựa theo JSON API */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-1.5">
              <span>🛏️ {room.bedDescription}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>📐 {room.sizeSqm} m²</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>👥 Sức chứa: {room.maxAdults} Người lớn + {room.maxChildren} Trẻ em</span>
            </div>
          </div>
        </div>

        {/* Khu vực giá cả và nút bấm hành động */}
        <div className="mt-6 flex justify-between items-end pt-4 border-t border-gray-100">
          <div>
            <span className="text-xs text-gray-400 block font-medium uppercase tracking-wider">Giá một đêm</span>
            <p className="text-2xl font-black text-blue-600">
              {room.basePrice.toLocaleString('vi-VN')}đ
              <span className="text-xs font-normal text-gray-400 ml-1">/ đêm</span>
            </p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition duration-200 shadow-md hover:shadow-lg text-sm">
            Xem phòng & Đặt ngay
          </button>
        </div>
      </div>

    </div>
  );
}