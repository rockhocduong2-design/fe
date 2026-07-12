'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { bookingApi } from '@/features/admin-bookings/services/booking.api';
import { BookingSummaryResponseDTO, PhysicalRoomDTO } from '@/features/admin-bookings/types/booking.types';
import InlineCheckInForm from '@/features/admin-bookings/components/InlineCheckInForm';
import InlineCheckOutForm from '@/features/admin-bookings/components/InlineCheckOutForm';
import InlineAddServiceForm from '@/features/admin-bookings/components/InlineAddServiceForm';

export default function BookingDetailPage() {
    const params = useParams(); // Lấy params từ URL
    const router = useRouter();
    const bookingId = Number(params.id); // Lấy ra ID (VD: 1, 2, 3...)

    const [booking, setBooking] = useState<any | null>(null);
    const [cleanRooms, setCleanRooms] = useState<PhysicalRoomDTO[]>([]);
    const [loading, setLoading] = useState(true);

    // State quản lý Modal Check-in / Check-out ngay tại trang chi tiết
    const [isCheckInMode, setIsCheckInMode] = useState(false);
    const [isCheckOutMode, setIsCheckOutMode] = useState(false);
    const [isAddServiceMode, setIsAddServiceMode] = useState(false);

    // Hàm tải chi tiết đơn hàng
    const fetchDetail = useCallback(async () => {
        if (!bookingId) return;
        try {
            setLoading(true);
            const [data, rooms] = await Promise.all([
                bookingApi.getBookingDetail(bookingId),
                bookingApi.getCleanRooms()
            ]);
            setBooking(data);
            setCleanRooms(rooms);
        } catch (error) {
            alert('Không thể tải chi tiết đơn hàng!');
            router.push('/portal/bookings');
        } finally {
            setLoading(false);
        }
    }, [bookingId, router]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    if (loading) {
        return <div className="p-12 text-center text-slate-500 font-bold">Đang tải chi tiết đơn đặt phòng #{bookingId}...</div>;
    }

    if (!booking) return null;

    const currentStatus = booking.status?.toUpperCase() || '';
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const isCheckInDateValid = true;
    // const isCheckInDateValid = todayStr >= booking.checkInDate && todayStr < booking.checkOutDate;


    const roomTotal = booking.rooms?.reduce((sum: number, r: any) => sum + r.price, 0) || 0;
    const serviceTotal = booking.services?.reduce((sum: number, svc: any) => sum + (svc.price * svc.quantity), 0) || 0;

    const grandTotal = roomTotal + serviceTotal;

    const remainingAmount = Math.max(0, grandTotal - (booking.paidAmount || 0));

    return (
        <div className="space-y-6 max-w-8xl w-full pb-12">
            {/* 1. HEADER TRANG CHI TIẾT */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/portal/bookings')}
                        className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                        title="Quay lại danh sách"
                    >
                        ←
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-black text-slate-800">Đơn #{booking.bookingCode}</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold 
                                ${currentStatus === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                                    currentStatus === 'CONFIRMED' ? 'bg-orange-100 text-orange-700' :
                                        currentStatus === 'CHECKED_IN' ? 'bg-blue-100 text-blue-700' :
                                            currentStatus === 'CHECKED_OUT' ? 'bg-emerald-100 text-emerald-700' :
                                                'bg-red-100 text-red-600' // Default cho CANCELLED
                                }`}
                            >
                                {currentStatus === 'PENDING' ? ' Chờ thanh toán' :
                                    currentStatus === 'CONFIRMED' ? ' Chờ Check-in' :
                                        currentStatus === 'CHECKED_IN' ? ' Đang ở' :
                                            currentStatus === 'CHECKED_OUT' ? ' Đã trả phòng' :
                                                ' Đã hủy'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Ngày đặt: {booking.createdAt}</p>
                    </div>
                </div>

                {/* NÚT KÍCH HOẠT CHẾ ĐỘ CHECK-IN */}
                <div className="flex items-center gap-3">
                    {currentStatus === 'CONFIRMED' && !isCheckInMode && (
                        <div className="flex flex-col items-end">
                            <button
                                onClick={() => setIsCheckInMode(true)}
                                disabled={!isCheckInDateValid}
                                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-black text-sm transition shadow-lg shadow-blue-500/20 flex items-center gap-2"
                            >
                                🔑 BẮT ĐẦU THỦ TỤC CHECK-IN
                            </button>

                            {!isCheckInDateValid && (
                                <span className="text-[11px] text-red-500 font-bold mt-1">
                                    ⚠️ Chỉ được làm thủ tục từ ngày {booking.checkInDate}
                                </span>
                            )}
                        </div>
                    )}
                    {currentStatus === 'CHECKED_IN' && (
                        <>
                            {/* Nút bật form Thêm dịch vụ */}
                            {!isAddServiceMode && !isCheckOutMode && (
                                <button
                                    onClick={() => setIsAddServiceMode(true)}
                                    className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-sm transition shadow-lg shadow-purple-500/20 flex items-center gap-1.5"
                                >
                                    🛒 Gọi thêm dịch vụ
                                </button>
                            )}

                            {/* Nút bật form Check-out */}
                            {!isCheckOutMode && !isAddServiceMode && (
                                <button onClick={() => setIsCheckOutMode(true)} className="...">💳 BẮT ĐẦU THỦ TỤC CHECK-OUT</button>
                            )}
                        </>
                    )}
                </div>

            </div>
            {isCheckInMode && (
                <InlineCheckInForm
                    bookingDetail={booking}
                    cleanRooms={cleanRooms}
                    onCancel={() => setIsCheckInMode(false)} // Hủy thì thu gọn lại
                    onSuccess={() => {
                        setIsCheckInMode(false); // Xong thì tắt form
                        fetchDetail();           // Tải lại dữ liệu trang chi tiết
                    }}
                />
            )}
            {isCheckOutMode && (
                <InlineCheckOutForm
                    bookingDetail={booking}
                    onCancel={() => setIsCheckOutMode(false)}
                    onSuccess={() => {
                        setIsCheckOutMode(false);
                        fetchDetail(); // Load lại, lúc này trạng thái sẽ đổi sang CHECKED_OUT
                    }}
                />
            )}
            {isAddServiceMode && (
                <InlineAddServiceForm
                    bookingId={booking.id}
                    onCancel={() => setIsAddServiceMode(false)}
                    onSuccess={() => {
                        setIsAddServiceMode(false);
                        fetchDetail(); // Load lại -> Lúc này tổng tiền totalAmount trong DB đã được cộng thêm -> UI tự cập nhật!
                    }}
                />
            )}

            {/* 2. NỘI DUNG CHI TIẾT CHIA 2 CỘT */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 w-full">

                {/* CỘT TRÁI (3/4): LỊCH TRÌNH, PHÒNG, KHÁCH & DỊCH VỤ */}
                <div className="lg:col-span-3 space-y-6">

                    {/* 1. Lịch trình lưu trú (Stay Info) - MỚI */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                        <div>
                            <span className="text-sm text-slate-500 font-medium block mb-1">Ngày nhận phòng (Check-in)</span>
                            <strong className="text-lg text-slate-800">{booking.checkInDate}</strong>
                        </div>
                        <div className="text-slate-300 font-black text-2xl">➔</div>
                        <div className="text-right">
                            <span className="text-sm text-slate-500 font-medium block mb-1">Ngày trả phòng (Check-out)</span>
                            <strong className="text-lg text-slate-800">{booking.checkOutDate}</strong>
                        </div>
                    </div>

                    {/* 2. Danh sách phòng & Khách lưu trú (Gom nhóm thông minh) */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                        <h3 className="font-bold text-base text-slate-800 border-b pb-3">
                            🛏️ Phân bổ Phòng & Khách lưu trú ({booking.rooms?.length || 0} phòng)
                        </h3>
                        <div className="space-y-4">
                            {booking.rooms?.map((room: any, idx: number) => {
                                // Lọc ra những khách được gán đúng vào phòng này
                                const roomGuests = booking.guests?.filter((g: any) => g.roomId === room.roomId) || [];

                                return (
                                    <div key={idx} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                                        {/* Tiêu đề phòng */}
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="font-black text-sm text-blue-900">
                                                    Suất #{idx + 1}: {room.roomTypeName || 'Hạng phòng tiêu chuẩn'}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-0.5">Mã suất: {room.id}</p>
                                            </div>
                                            <div className="text-right flex flex-col items-end gap-1">
                                                <span className="font-bold text-sm text-slate-800">
                                                    {room.price?.toLocaleString('vi-VN')} đ
                                                </span>
                                                {room.roomId ? (
                                                    <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md">
                                                        Phòng vật lý: {room.roomNumber || room.roomId}
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-md">
                                                        Chưa xếp phòng
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Danh sách khách trong phòng này */}
                                        {roomGuests.length > 0 ? (
                                            <div className="mt-3 pt-3 border-t border-slate-200/60">
                                                <p className="text-xs font-bold text-slate-600 mb-2">👥 Khách đang ở phòng này:</p>
                                                <ul className="space-y-2">
                                                    {roomGuests.map((guest: any, gIdx: number) => (
                                                        <li key={gIdx} className="text-sm flex gap-3 text-slate-700 bg-white p-2 rounded-lg border border-slate-100">
                                                            <span className="font-medium min-w-[150px]">
                                                                {guest.lastName} {guest.firstName}
                                                            </span>
                                                            <span className="text-slate-400">|</span>
                                                            <span className="text-slate-500">CCCD: {guest.idCardNumber || 'N/A'}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ) : (
                                            <div className="mt-3 pt-3 border-t border-slate-200/60">
                                                <p className="text-xs text-amber-600 italic">⚠️ Chưa có dữ liệu khách lưu trú cho phòng này.</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* 3. Danh sách dịch vụ phát sinh (Chỉ hiện khi có dịch vụ) */}
                    {booking.services && booking.services.length > 0 && (
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                            <h3 className="font-bold text-base text-purple-700 border-b pb-3">
                                🛒 Dịch vụ đã sử dụng
                            </h3>
                            <div className="divide-y border border-slate-100 rounded-xl overflow-hidden">
                                {booking.services.map((svc: any, idx: number) => (
                                    <div key={idx} className="p-3 bg-slate-50 flex justify-between items-center text-sm">
                                        <div>
                                            <span className="font-medium text-slate-800">{svc.serviceName}</span>
                                            <span className="text-xs text-slate-500 ml-2">x{svc.quantity}</span>
                                            {svc.roomId && <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded ml-2">Cho phòng: ID {svc.roomId}</span>}
                                        </div>
                                        <strong className="text-slate-800">
                                            {(svc.price * svc.quantity).toLocaleString('vi-VN')} đ
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 4. Ghi chú */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="font-bold text-base text-slate-800 mb-2">📝 Ghi chú từ khách hàng</h3>
                        <p className="text-sm text-slate-600 bg-amber-50/50 border border-amber-100 p-3 rounded-xl italic">
                            {booking.note || 'Không có ghi chú nào.'}
                        </p>
                    </div>
                </div>

                {/* CỘT PHẢI (1/4): NGƯỜI ĐẶT & TÀI CHÍNH */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Người đặt */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <h3 className="font-bold text-base text-slate-800 border-b pb-3">👤 Người đặt (Booker)</h3>
                        <div>
                            <span className="text-xs text-slate-400 block">Họ và tên</span>
                            <strong className="text-sm text-slate-800">{booking.guestLastName} {booking.guestFirstName}</strong>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400 block">Số điện thoại</span>
                            <strong className="text-sm text-blue-600">{booking.guestPhone}</strong>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400 block">Email</span>
                            <span className="text-sm text-slate-600">{booking.guestEmail}</span>
                        </div>
                    </div>

                    {/* Tài chính (Đã chuẩn hóa Deposit và Paid) */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <h3 className="font-bold text-base text-slate-800 border-b pb-3">💰 Tổng kết chi phí</h3>

                        {/* Phân rã chi tiết */}
                        <div className="space-y-2 pt-1">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Tiền phòng ({booking.rooms?.length || 0}):</span>
                                <span className="text-slate-800">{roomTotal.toLocaleString('vi-VN')} đ</span>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Tiền dịch vụ phát sinh:</span>
                                <span className="text-slate-800">{serviceTotal.toLocaleString('vi-VN')} đ</span>
                            </div>
                        </div>

                        {/* Tổng cộng */}
                        <div className="flex justify-between text-sm font-bold border-t pt-3 mt-2">
                            <span className="text-slate-700">TỔNG CHI PHÍ:</span>
                            <span className="text-slate-800">{grandTotal.toLocaleString('vi-VN')} đ</span>
                        </div>

                        {/* Đã thanh toán */}
                        <div className="flex justify-between text-sm pt-1">
                            <span className="text-slate-500">Đã thanh toán (Cọc + Trả trước):</span>
                            <strong className="text-emerald-600">
                                - {(booking.paidAmount || 0).toLocaleString('vi-VN')} đ
                            </strong>
                        </div>

                        {/* Còn lại cần thu (Màu đỏ cho nổi bật) */}
                        <div className="flex justify-between items-center text-base font-black border-t border-dashed border-slate-300 pt-4 mt-2 text-red-600">
                            <span>CÒN LẠI CẦN THU:</span>
                            <span className="text-xl">{remainingAmount.toLocaleString('vi-VN')} đ</span>
                        </div>

                        {/* Trạng thái thanh toán (Badge) */}
                        <div className="pt-3 text-center">
                            <span className={`px-3 py-1.5 text-[11px] uppercase font-black rounded-lg border 
                                ${remainingAmount === 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                                    booking.paidAmount > 0 ? 'bg-amber-50 text-amber-600 border-amber-200' :
                                        'bg-red-50 text-red-600 border-red-200'}`}>
                                {remainingAmount === 0 ? '✅ Đã thanh toán đủ' :
                                    booking.paidAmount > 0 ? '⏳ Đã cọc / Trả 1 phần' :
                                        '⚠️ Chưa thanh toán'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}