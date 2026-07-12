'use client';

import React, { useState, useEffect } from 'react';
import { bookingApi } from '../services/booking.api';
import { BookingDetailDTO, PhysicalRoomDTO, BookingGuestRequestDTO, RoomAssignmentDTO } from '../types/booking.types';

interface InlineCheckInFormProps {
  bookingDetail: BookingDetailDTO;
  cleanRooms: PhysicalRoomDTO[];
  onCancel: () => void;
  onSuccess: () => void;
}

export default function InlineCheckInForm({ bookingDetail, cleanRooms, onCancel, onSuccess }: InlineCheckInFormProps) {
  const [submitting, setSubmitting] = useState(false);

  // 1. State gán phòng vật lý: { bookingRoomId: 1, roomId: 101 }
  const [roomAssignments, setRoomAssignments] = useState<RoomAssignmentDTO[]>([]);

  // 2. State danh sách khách (Mỗi khách đều gắn kèm roomId)
  const [guests, setGuests] = useState<BookingGuestRequestDTO[]>([]);

  const [isDeclaredToPolice, setIsDeclaredToPolice] = useState<boolean>(true);

  // Khởi tạo state khi load form
  useEffect(() => {
    const roomsList = bookingDetail?.rooms || [];

    if (roomsList.length > 0) {
      const initialAssignments = roomsList.map((br: any) => ({
        bookingRoomId: br.id,
        roomId: 0
      }));
      setRoomAssignments(initialAssignments);

      setGuests([{
        idCardNumber: '', firstName: '', lastName: '', gender: 'male',
        dob: '1990-01-01', nationality: 'Vietnam', address: '',
        roomId: roomsList[0].id
      }]);
    }
  }, [bookingDetail]);

  // Xử lý chọn phòng vật lý cho suất phòng
  const handleRoomSelect = (bookingRoomId: number, roomId: number) => {
    setRoomAssignments(prev => prev.map(item =>
      item.bookingRoomId === bookingRoomId ? { ...item, roomId } : item
    ));

    // Cập nhật lại roomId cho những khách đang thuộc suất phòng này
    setGuests(prev => prev.map(g =>
      g.roomId === bookingRoomId ? { ...g, roomId: roomId || bookingRoomId } : g
    ));
  };

  // Thêm 1 khách vào cụ thể một suất phòng (bookingRoomId)
  const handleAddGuestToRoom = (targetRoomId: number) => {
    setGuests(prev => [...prev, {
      idCardNumber: '', firstName: '', lastName: '', gender: 'male',
      dob: '1990-01-01', nationality: 'Vietnam', address: '',
      roomId: targetRoomId // 👈 Khóa chặt khách vào phòng này!
    }]);
  };

  // Xóa khách
  const handleRemoveGuest = (indexToRemove: number) => {
    if (guests.length === 1) return alert('⚠️ Đơn đặt phòng phải có ít nhất 1 khách lưu trú!');
    setGuests(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Cập nhật trường thông tin khách
  const handleGuestChange = (index: number, field: keyof BookingGuestRequestDTO, value: string | number) => {
    setGuests(prev => prev.map((g, idx) => idx === index ? { ...g, [field]: value } : g));
  };

  const handleCopyBookerInfo = (targetRoomId: number) => {
    setGuests(prev => [...prev, {
      idCardNumber: '',
      lastName: bookingDetail.guestLastName || '',
      firstName: bookingDetail.guestFirstName || '',
      gender: 'male',
      dob: '1990-01-01',
      nationality: 'Vietnam',
      address: '',
      roomId: targetRoomId
    }]);
  };

  // GỬI FORM VỀ BACKEND
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate 1: Bắt buộc chọn phòng vật lý cho tất cả suất phòng
    if (roomAssignments.some(item => item.roomId === 0)) {
      return alert('⚠️ Vui lòng gán phòng vật lý thực tế cho tất cả các suất phòng!');
    }

    // Validate 2: Bắt buộc nhập đầy đủ PA08
    if (guests.some(g => !g.idCardNumber || !g.firstName || !g.lastName || !g.address)) {
      return alert('⚠️ Vui lòng nhập đầy đủ CCCD, Họ tên và Địa chỉ của tất cả khách để kết xuất báo cáo PA08!');
    }

    try {
      setSubmitting(true);

      // Chuẩn bị payload chuẩn 100% theo yêu cầu CheckInInteractor.java
      await bookingApi.checkInBooking(bookingDetail.id, {
        roomAssignments: roomAssignments,
        guests: guests,
        isDeclaredToPolice: isDeclaredToPolice
      });

      alert('🎉 Check-in thành công! Đã gán phòng và cập nhật danh sách khách lưu trú.');
      onSuccess();
    } catch (error: any) {
      alert(`❌ Lỗi Check-in từ hệ thống: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-blue-500 shadow-xl space-y-6 animate-in fade-in duration-200 w-full">

      {/* HEADER FORM */}
      <div className="flex flex-wrap justify-between items-center border-b border-blue-100 pb-4 bg-blue-50/60 -m-6 p-6 rounded-t-2xl gap-4">
        <div>
          <h2 className="text-lg font-black text-blue-900 flex items-center gap-2">
            <span>🔑 THỦ TỤC CHECK-IN & PHÂN BỔ KHÁCH VÀO PHÒNG</span>
          </h2>
          <p className="text-xs text-blue-700 mt-0.5 font-medium">Gán phòng vật lý sạch và khai báo danh sách khách lưu trú chi tiết cho từng phòng</p>
        </div>
        <button type="button" onClick={onCancel} disabled={submitting} className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer">
          ✕ Hủy Check-in
        </button>
      </div>

      {/* DANH SÁCH CỤM PHÒNG (ROOM BLOCKS) - TƯ DUY PROGRESSIVE DISCLOSURE */}
      <div className="space-y-6 pt-2">
        {(bookingDetail?.rooms || []).map((br: any, roomIdx: number) => {

          const occupiedRoomIds = roomAssignments
            .filter(item => item.bookingRoomId !== br.id) // Chỉ lấy các suất khác
            .map(item => item.roomId);

          // Lấy ra phòng vật lý đang được gán cho suất này
          const currentAssignedRoomId = roomAssignments.find(r => r.bookingRoomId === br.id)?.roomId || 0;

          const availableRooms = cleanRooms.filter(room =>
            room.roomTypeId === br.roomTypeId &&
            (!occupiedRoomIds.includes(room.id) || room.id === currentAssignedRoomId)
          );

          // Lọc ra danh sách khách đang được xếp vào phòng này
          const roomGuests = guests.map((g, originalIdx) => ({ ...g, originalIdx }))
            .filter(g => g.roomId === br.id || (currentAssignedRoomId !== 0 && g.roomId === currentAssignedRoomId));

          return (
            <div key={br.id} className="bg-slate-50 p-5 rounded-2xl border-2 border-slate-200/80 space-y-4 shadow-sm">

              {/* BƯỚC 1 CỦA CỤM: CHỌN PHÒNG VẬT LÝ */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <div>
                  <span className="font-black text-sm text-slate-800 uppercase tracking-wider block">
                    🛏️ Suất phòng #{roomIdx + 1}: <span className="text-blue-600">{br.roomTypeName}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">Mã đặt phòng phụ: ID {br.id} | Giá: {br.price?.toLocaleString('vi-VN')} đ</span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Chỉ định phòng: <span className="text-red-500">*</span></label>
                  <select
                    value={currentAssignedRoomId}
                    onChange={(e) => handleRoomSelect(br.id, Number(e.target.value))}
                    className="p-2.5 border-2 border-blue-400 rounded-xl text-sm font-black bg-blue-50/50 text-blue-900 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer min-w-[220px]"
                    required
                  >
                    <option value={0}>-- Chọn phòng Sạch --</option>
                    {availableRooms.map(room => (
                      <option key={room.id} value={room.id}>
                        Phòng {room.roomNumber} (Tầng {room.floor}) — 🟢 Sạch
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* BƯỚC 2 CỦA CỤM: DANH SÁCH KHÁCH Ở TRONG PHÒNG NÀY */}
              <div className="space-y-3 pl-2 md:pl-4 border-l-4 border-blue-500">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    👥 Khách lưu trú tại phòng này ({roomGuests.length} người):
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyBookerInfo(currentAssignedRoomId || br.id)}
                      className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-[11px] rounded-lg transition border border-amber-300 cursor-pointer"
                      title="Chép nhanh họ tên người đặt vào phòng này"
                    >
                      ⚡ Chép người đặt
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddGuestToRoom(currentAssignedRoomId || br.id)}
                      className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold text-xs rounded-lg transition border border-blue-300 cursor-pointer flex items-center gap-1"
                    >
                      + Thêm khách vào phòng này
                    </button>
                  </div>
                </div>

                {/* Render các form khách của phòng này */}
                {roomGuests.length === 0 ? (
                  <div className="p-4 bg-white/60 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-400 italic">
                    Chưa có khách nào được xếp vào phòng này. Bấm "+ Thêm khách" ở trên.
                  </div>
                ) : (
                  roomGuests.map((guest, idx) => (
                    <div key={guest.originalIdx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3 relative hover:border-blue-300 transition">
                      <div className="flex justify-between items-center border-b pb-2">
                        <span className="font-bold text-xs text-blue-600">👤 Khách #{idx + 1}</span>
                        <button type="button" onClick={() => handleRemoveGuest(guest.originalIdx)} className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer">
                          ✕ Xóa
                        </button>
                      </div>

                      {/* LƯỚI 12 CỘT: CCCD - HỌ - TÊN */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Số CCCD / Passport *</label>
                          <input
                            type="text" required placeholder="079090123..."
                            value={guest.idCardNumber}
                            onChange={e => handleGuestChange(guest.originalIdx, 'idCardNumber', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="md:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Họ (Last Name) *</label>
                          <input
                            type="text" required placeholder="Nguyễn"
                            value={guest.lastName}
                            onChange={e => handleGuestChange(guest.originalIdx, 'lastName', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="md:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên (First Name) *</label>
                          <input
                            type="text" required placeholder="Duy"
                            value={guest.firstName}
                            onChange={e => handleGuestChange(guest.originalIdx, 'firstName', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* LƯỚI 12 CỘT: NGÀY SINH - GIỚI TÍNH - QUỐC TỊCH - ĐỊA CHỈ */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Ngày sinh *</label>
                          <input
                            type="date" required value={guest.dob}
                            onChange={e => handleGuestChange(guest.originalIdx, 'dob', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Giới tính</label>
                          <select
                            value={guest.gender}
                            onChange={e => handleGuestChange(guest.originalIdx, 'gender', e.target.value as any)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                          >
                            <option value="male">Nam</option>
                            <option value="female">Nữ</option>
                            <option value="other">Khác</option>
                          </select>
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Quốc tịch *</label>
                          <input
                            type="text" required placeholder="Vietnam" value={guest.nationality}
                            onChange={e => handleGuestChange(guest.originalIdx, 'nationality', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="md:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Địa chỉ / Quê quán *</label>
                          <input
                            type="text" required placeholder="Phường, Quận, TP..." value={guest.address || ''}
                            onChange={e => handleGuestChange(guest.originalIdx, 'address', e.target.value)}
                            className="w-full p-2 text-xs font-semibold border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* PHẦN 3: CAM KẾT CÔNG AN & NÚT HÀNH ĐỘNG */}
      <div className="border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 bg-amber-50 p-3.5 rounded-xl border border-amber-200 flex-1 min-w-[300px]">
          <input
            type="checkbox" id="police_inline" checked={isDeclaredToPolice}
            onChange={e => setIsDeclaredToPolice(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded cursor-pointer accent-blue-600"
          />
          <label htmlFor="police_inline" className="text-xs font-bold text-amber-900 cursor-pointer select-none">
            Xác nhận đã hoàn tất thủ tục khai báo tạm trú cho Công an phường/xã theo đúng quy định pháp luật
          </label>
        </div>

        <div className="flex gap-3 ml-auto">
          <button type="button" onClick={onCancel} disabled={submitting} className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition cursor-pointer">
            Hủy bỏ
          </button>
          <button type="submit" disabled={submitting || cleanRooms.length === 0} className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50 flex items-center gap-2 cursor-pointer">
            {submitting ? 'Đang xử lý Check-in...' : '🔑 CHỐT CHECK-IN & GÁN PHÒNG'}
          </button>
        </div>
      </div>
    </form>
  );
}