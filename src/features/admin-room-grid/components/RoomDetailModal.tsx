'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { RoomGridItemDTO } from '../types/roomGrid.types';

interface RoomDetailModalProps {
  room: RoomGridItemDTO;
  onClose: () => void;
}

export default function RoomDetailModal({ room, onClose }: RoomDetailModalProps) {
  const router = useRouter();

  // Helper render Badge trạng thái
  const renderStatus = () => {
    switch (room.statusColor) {
      case 'CLEAN':
        return <span className="bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1 rounded-full text-xs">🟢 Phòng sạch (Sẵn sàng đón khách)</span>;
      case 'OCCUPIED':
        return <span className="bg-blue-100 text-blue-800 font-extrabold px-3 py-1 rounded-full text-xs">🔵 Đang có khách lưu trú</span>;
      case 'DIRTY':
        return <span className="bg-amber-100 text-amber-800 font-extrabold px-3 py-1 rounded-full text-xs">🟡 Phòng bẩn (Chưa dọn buồng)</span>;
      case 'REPAIR':
        return <span className="bg-rose-100 text-rose-800 font-extrabold px-3 py-1 rounded-full text-xs">🔴 Đang sửa chữa / Có sự cố</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans text-slate-800">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-xs animate-in zoom-in-95 duration-150">
        
        {/* HEADER */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Tầng {room.floor}</span>
            <h3 className="text-xl font-black text-white">Phòng {room.roomNumber}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold text-base cursor-pointer">✕</button>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <span className="font-bold text-slate-500">Trạng thái hiện tại:</span>
            {renderStatus()}
          </div>

          <div>
            <span className="block font-bold text-slate-500 mb-1">Hạng phòng:</span>
            <span className="font-extrabold text-slate-800 text-sm bg-slate-50 p-2 rounded-lg block border border-slate-200/60">
              {room.roomTypeName}
            </span>
          </div>

          {/* Nếu phòng đang có khách */}
          {room.statusColor === 'OCCUPIED' && (
            <div className="bg-blue-50/80 border border-blue-200 p-3 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-blue-900">Khách lưu trú:</span>
                <span className="font-black text-blue-950 text-sm">👤 {room.currentGuestName || 'Khách vãng lai'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-blue-900">Ngày trả phòng (Out):</span>
                <span className="font-extrabold text-blue-700 font-mono">{room.checkOutDate || '—'}</span>
              </div>
              {room.currentBookingId && (
                <button
                  onClick={() => router.push(`/portal/bookings/${room.currentBookingId}`)}
                  className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition shadow-xs cursor-pointer text-center block"
                >
                  📄 Xem Đơn Đặt Phòng #{room.currentBookingId}
                </button>
              )}
            </div>
          )}

          {/* Nếu phòng đang hỏng/sửa */}
          {room.statusColor === 'REPAIR' && (
            <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl space-y-1">
              <span className="font-bold text-rose-900 block">⚠️ Ghi chú sự cố:</span>
              <p className="font-semibold text-rose-700 italic">"{room.exceptionNote || 'Đang bảo trì kỹ thuật'}"</p>
              <button
                onClick={() => router.push('/portal/exceptions')}
                className="w-full mt-2 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-lg transition shadow-xs cursor-pointer text-center block"
              >
                🚨 Mở Module Quản Lý Sự Cố
              </button>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button onClick={onClose} className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition cursor-pointer">
            Đóng cửa sổ
          </button>
        </div>

      </div>
    </div>
  );
}