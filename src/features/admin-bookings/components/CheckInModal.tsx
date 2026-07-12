'use client';

import React, { useState, useEffect } from 'react';
import { bookingApi } from '../services/booking.api';
import { BookingSummaryResponseDTO, BookingDetailDTO, PhysicalRoomDTO, BookingGuestRequestDTO, RoomAssignmentDTO } from '../types/booking.types';

interface CheckInModalProps {
  bookingSummary: BookingSummaryResponseDTO;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CheckInModal({ bookingSummary, onClose, onSuccess }: CheckInModalProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Dữ liệu từ Backend
  const [bookingDetail, setBookingDetail] = useState<BookingDetailDTO | null>(null);
  const [cleanRooms, setCleanRooms] = useState<PhysicalRoomDTO[]>([]);

  // State lưu Form Check-in gửi lên Backend
  const [roomAssignments, setRoomAssignments] = useState<RoomAssignmentDTO[]>([]);
  const [isDeclaredToPolice, setIsDeclaredToPolice] = useState<boolean>(true);
  
  // Khởi tạo sẵn 1 khách hàng mặc định
  const [guests, setGuests] = useState<BookingGuestRequestDTO[]>([
    { idCardNumber: '', firstName: '', lastName: '', gender: 'male', dob: '1990-01-01', nationality: 'Vietnam' }
  ]);

  // 1. Tải chi tiết đơn hàng và danh sách phòng sạch khi mở Modal
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [detail, rooms] = await Promise.all([
          bookingApi.getBookingDetail(bookingSummary.id),
          bookingApi.getCleanRooms()
        ]);
        setBookingDetail(detail);
        setCleanRooms(rooms);

        // Khởi tạo mảng roomAssignments mặc định rỗng cho từng phòng đã đặt
        if (detail?.bookingRooms) {
          const initialAssignments = detail.bookingRooms.map(br => ({
            bookingRoomId: br.id,
            roomId: 0 // Chưa chọn
          }));
          setRoomAssignments(initialAssignments);
        }
      } catch (error) {
        alert('Lỗi khi tải dữ liệu chuẩn bị Check-in!');
        onClose();
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [bookingSummary.id, onClose]);

  // 2. Xử lý khi Lễ tân chọn phòng vật lý cho 1 bookingRoomId
  const handleRoomSelect = (bookingRoomId: number, roomId: number) => {
    setRoomAssignments(prev => prev.map(item => 
      item.bookingRoomId === bookingRoomId ? { ...item, roomId } : item
    ));
  };

  // 3. Xử lý thêm / xóa / sửa thông tin khách lưu trú
  const handleAddGuest = () => {
    setGuests(prev => [...prev, { idCardNumber: '', firstName: '', lastName: '', gender: 'male', dob: '1990-01-01', nationality: 'Vietnam' }]);
  };

  const handleRemoveGuest = (index: number) => {
    if (guests.length === 1) return alert('Phải có ít nhất 1 khách lưu trú!');
    setGuests(prev => prev.filter((_, i) => i !== index));
  };

  const handleGuestChange = (index: number, field: keyof BookingGuestRequestDTO, value: string) => {
    setGuests(prev => prev.map((guest, i) => i === index ? { ...guest, [field]: value } : guest));
  };

  // 4. GỬI FORM CHECK-IN
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Kiểm tra xem đã gán đủ phòng chưa
    const unassigned = roomAssignments.some(item => item.roomId === 0);
    if (unassigned) {
      return alert('⚠️ Vui lòng chọn số phòng thực tế cho tất cả các phòng đã đặt!');
    }

    // Kiểm tra thông tin CCCD khách hàng
    const invalidGuest = guests.some(g => !g.idCardNumber || !g.firstName || !g.lastName);
    if (invalidGuest) {
      return alert('⚠️ Vui lòng điền đầy đủ CCCD và Họ tên cho khách lưu trú!');
    }

    try {
      setSubmitting(true);
      // Chuẩn bị payload chuẩn 100% theo CheckInRequestDTO.java
      await bookingApi.checkInBooking(bookingSummary.id, {
        roomAssignments: roomAssignments,
        guests: guests,
        isDeclaredToPolice: isDeclaredToPolice
      });

      alert('🎉 Check-in thành công! Khách đã được gán phòng.');
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(`Lỗi Check-in: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 text-white font-bold">Đang tải dữ liệu phòng...</div>;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl my-8 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center pb-3 border-b mb-4 shrink-0">
          <div>
            <h3 className="text-xl font-black text-slate-800">🔑 Check-in Nhận Phòng</h3>
            <p className="text-xs text-slate-500">Mã đơn: <strong className="text-blue-600">{bookingSummary.bookingCode}</strong></p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto pr-2 flex-1 custom-scrollbar">
          
          {/* PHẦN 1: GÁN PHÒNG VẬT LÝ (roomAssignments) */}
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            <h4 className="font-bold text-sm text-blue-900 mb-3">1. Gán số phòng thực tế ({roomAssignments.length} phòng)</h4>
            <div className="space-y-3">
              {bookingDetail?.bookingRooms?.map((br, idx) => (
                <div key={br.id} className="flex items-center justify-between bg-white p-3 rounded-lg border shadow-sm">
                  <div>
                    <span className="font-bold text-sm text-slate-800">Phòng #{idx + 1}: {br.roomTypeName || 'Hạng phòng'}</span>
                    <p className="text-xs text-slate-400">Mã hệ thống: ID {br.id}</p>
                  </div>
                  <select
                    value={roomAssignments.find(r => r.bookingRoomId === br.id)?.roomId || 0}
                    onChange={(e) => handleRoomSelect(br.id, Number(e.target.value))}
                    className="p-2 border rounded-lg text-sm font-semibold bg-slate-50 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value={0}>-- Chọn số phòng Sạch --</option>
                    {cleanRooms
                      // (Tùy chọn) lọc những phòng cùng loại với br.roomTypeId: .filter(r => r.roomTypeId === br.roomTypeId)
                      .map(room => (
                        <option key={room.id} value={room.id}>
                          Phòng {room.roomNumber} (Tầng {room.floor}) - 🟢 Sạch
                        </option>
                      ))
                    }
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* PHẦN 2: THÔNG TIN KHÁCH LƯU TRÚ (guests) */}
          <div className="bg-slate-50 p-4 rounded-xl border">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-sm text-slate-800">2. Danh sách khách lưu trú ({guests.length} người)</h4>
              <button type="button" onClick={handleAddGuest} className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200">
                + Thêm khách
              </button>
            </div>

            <div className="space-y-4">
              {guests.map((guest, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border relative space-y-3 shadow-sm">
                  <div className="flex justify-between text-xs font-bold text-slate-400 border-b pb-1">
                    <span>Khách thứ #{idx + 1}</span>
                    {guests.length > 1 && (
                      <button type="button" onClick={() => handleRemoveGuest(idx)} className="text-red-500 hover:underline">Xóa</button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">CCCD/Passport *</label>
                      <input
                        type="text" required placeholder="079090..."
                        value={guest.idCardNumber}
                        onChange={e => handleGuestChange(idx, 'idCardNumber', e.target.value)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">Họ (Last Name) *</label>
                      <input
                        type="text" required placeholder="Nguyễn"
                        value={guest.lastName}
                        onChange={e => handleGuestChange(idx, 'lastName', e.target.value)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">Tên (First Name) *</label>
                      <input
                        type="text" required placeholder="Duy"
                        value={guest.firstName}
                        onChange={e => handleGuestChange(idx, 'firstName', e.target.value)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">Ngày sinh (DOB)</label>
                      <input
                        type="date" required
                        value={guest.dob}
                        onChange={e => handleGuestChange(idx, 'dob', e.target.value)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">Giới tính</label>
                      <select
                        value={guest.gender}
                        onChange={e => handleGuestChange(idx, 'gender', e.target.value as any)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500"
                      >
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="other">Khác</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600">Quốc tịch</label>
                      <input
                        type="text" required
                        value={guest.nationality}
                        onChange={e => handleGuestChange(idx, 'nationality', e.target.value)}
                        className="w-full p-1.5 text-xs border rounded outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PHẦN 3: KHAI BÁO CÔNG AN (isDeclaredToPolice) */}
          <div className="flex items-center gap-3 bg-amber-50 p-3 rounded-xl border border-amber-200">
            <input
              type="checkbox"
              id="police"
              checked={isDeclaredToPolice}
              onChange={e => setIsDeclaredToPolice(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded cursor-pointer"
            />
            <label htmlFor="police" className="text-xs font-bold text-amber-900 cursor-pointer">
              Đã hoàn tất thủ tục khai báo tạm trú cho Công an phường/xã theo quy định
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm">
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={submitting || cleanRooms.length === 0}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {submitting ? 'Đang xử lý Check-in...' : '🔑 Xác nhận Check-in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}