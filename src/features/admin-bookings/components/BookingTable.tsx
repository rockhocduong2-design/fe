'use client';

import React from 'react';
import { BookingSummaryResponseDTO, SpringPageResponse } from '../types/booking.types';
import { useRouter } from 'next/navigation';

interface BookingTableProps {
    data: SpringPageResponse<BookingSummaryResponseDTO> | null;
    loading: boolean;
    onPageChange: (newPage: number) => void;
}

export default function BookingTable({ data, loading, onPageChange }: BookingTableProps) {
    const router = useRouter();
    // Hàm hiển thị huy hiệu trạng thái (Badge) đẹp mắt
    const renderStatusBadge = (status: string) => {
        const upperStatus = status?.toUpperCase() || '';
        switch (upperStatus) {
            case 'PENDING':
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">Chờ thanh toán</span>;
            case 'CONFIRMED':
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700">Chờ Check-in</span>;
            case 'CHECKED_IN':
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">Đang ở</span>;
            case 'CHECKED_OUT':
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">Đã Check-out</span>;
            case 'CANCELLED':
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-600">Đã hủy</span>;
            default:
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
        }
    };

    if (loading && (!data || data.content.length === 0)) {
        return <div className="bg-white p-12 text-center text-slate-400 font-medium rounded-2xl border border-slate-100 shadow-sm">Đang tải danh sách đặt phòng...</div>;
    }

    if (!data || data.content.length === 0) {
        return <div className="bg-white p-12 text-center text-slate-400 font-medium rounded-2xl border border-slate-100 shadow-sm">Không tìm thấy đơn đặt phòng nào khớp yêu cầu!</div>;
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col justify-between">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold text-xs uppercase tracking-wider">
                            <th className="p-4">Mã đơn</th>
                            <th className="p-4">Khách hàng</th>
                            <th className="p-4">Lưu trú</th>
                            <th className="p-4 text-center">Phòng</th>
                            <th className="p-4">Tổng tiền / Đã cọc</th>
                            <th className="p-4">Trạng thái</th>
                            <th className="p-4 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                        {data.content.map((item) => {
                            // Lấy status chuẩn hóa về chữ HOA
                            const currentStatus = item.status?.toUpperCase() || '';

                            return (
                                <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                    <td className="p-4 font-bold text-blue-600">{item.bookingCode}</td>
                                    <td className="p-4">
                                        <p className="font-bold text-slate-800">{item.guestFullName}</p>
                                        <p className="text-xs text-slate-400">{item.guestPhone}</p>
                                    </td>
                                    <td className="p-4 text-xs">
                                        <div><span className="text-emerald-600 font-bold">IN:</span> {item.checkInDate}</div>
                                        <div className="mt-0.5"><span className="text-red-500 font-bold">OUT:</span> {item.checkOutDate}</div>
                                    </td>
                                    <td className="p-4 text-center font-bold text-slate-800">
                                        {item.totalRooms}
                                    </td>
                                    <td className="p-4">
                                        <div className="font-bold text-slate-800">{item.totalAmount?.toLocaleString('vi-VN')} đ</div>
                                        <div className="text-xs text-emerald-600 font-semibold">Cọc: {item.paidAmount?.toLocaleString('vi-VN')} đ</div>
                                    </td>
                                    <td className="p-4">
                                        {renderStatusBadge(item.status)}
                                    </td>

                                    {/* 2. TỐI ƯU: Gộp tất cả nút vào 1 ô <td> duy nhất */}
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center items-center gap-2">

                                            {/* Nút Chi tiết (Luôn hiện) */}
                                            <button
                                                onClick={() => router.push(`/portal/bookings/${item.id}`)}
                                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                                                title="Xem chi tiết"
                                            >
                                                👁️
                                            </button>



                                            {/* Nếu đơn đã hoàn tất hoặc đã hủy thì hiện chữ */}
                                            {currentStatus !== 'PENDING' && currentStatus !== 'CHECKED_IN' && (
                                                <span className="text-xs text-slate-400 font-semibold italic">Đã xử lý</span>
                                            )}

                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* THANH PHÂN TRANG (Pagination) */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold bg-slate-50/50">
                <div>
                    Hiển thị trang <span className="font-bold text-slate-800">{data.number + 1}</span> / <span className="font-bold text-slate-800">{data.totalPages}</span> (Tổng {data.totalElements} đơn)
                </div>
                <div className="flex gap-1.5">
                    <button
                        disabled={data.first || loading}
                        onClick={() => onPageChange(data.number - 1)}
                        className="px-3 py-1.5 rounded-lg border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 font-bold transition"
                    >
                        ← Trước
                    </button>
                    <button
                        disabled={data.last || loading}
                        onClick={() => onPageChange(data.number + 1)}
                        className="px-3 py-1.5 rounded-lg border bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 font-bold transition"
                    >
                        Sau →
                    </button>
                </div>
            </div>
        </div>
    );
}