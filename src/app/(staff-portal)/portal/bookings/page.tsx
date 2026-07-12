'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { bookingApi } from '@/features/admin-bookings/services/booking.api';
import { BookingSummaryResponseDTO, SpringPageResponse } from '@/features/admin-bookings/types/booking.types';
import BookingFilter from '@/features/admin-bookings/components/BookingFilter';
import BookingTable from '@/features/admin-bookings/components/BookingTable';

// 1. ĐÃ MỞ COMMENT IMPORT CHECKOUT MODAL
import CheckInModal from '@/features/admin-bookings/components/CheckInModal';
// import CheckOutModal from '@/features/admin-bookings/components/CheckOutModal';

export default function AdminBookingsPage() {
    const [data, setData] = useState<SpringPageResponse<BookingSummaryResponseDTO> | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    // =========================================================================
    // 2. BỔ SUNG CỤM STATE & HÀM QUẢN LÝ MODAL (Đoạn này nãy bạn quên dán nè!)
    // =========================================================================
    const [selectedBooking, setSelectedBooking] = useState<BookingSummaryResponseDTO | null>(null);
    const [modalType, setModalType] = useState<'CHECK_IN' | 'CHECK_OUT' | null>(null);

    const handleOpenAction = (booking: BookingSummaryResponseDTO, type: 'CHECK_IN' | 'CHECK_OUT') => {
        setSelectedBooking(booking);
        setModalType(type);
    };

    const handleCloseModal = () => {
        setSelectedBooking(null);
        setModalType(null);
    };
    // =========================================================================

    // State lưu trữ bộ lọc hiện tại
    const [filters, setFilters] = useState({
        keyword: '',
        status: '',
        page: 0,
        size: 10,
    });

    // Gọi API lấy dữ liệu
    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const result = await bookingApi.getAdminBookings(filters);
            setData(result);
        } catch (error) {
            console.error('Lỗi tải danh sách đặt phòng:', error);
            alert('Không thể tải danh sách đơn hàng từ máy chủ!');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // Tự động gọi lại API khi bộ lọc thay đổi
    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    // Xử lý khi người dùng ấn nút Lọc / Tìm kiếm
    const handleFilterChange = (keyword: string, status: string) => {
        setFilters((prev) => ({
            ...prev,
            keyword,
            status,
            page: 0, // Khi lọc từ khóa mới thì phải đưa về trang 0 (Trang đầu tiên)
        }));
    };

    // Xử lý khi bấm nút chuyển trang
    const handlePageChange = (newPage: number) => {
        setFilters((prev) => ({
            ...prev,
            page: newPage,
        }));
    };

    return (
        <div className="space-y-6 relative">
            {/* Header trang */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-black text-slate-800">Quản lý Đặt phòng</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Tra cứu, theo dõi và quản lý danh sách đơn đặt phòng trong hệ thống
                    </p>
                </div>
            </div>

            {/* 1. Component Lọc & Tìm kiếm */}
            <BookingFilter onFilterChange={handleFilterChange} loading={loading} />

            {/* 2. Component Bảng hiển thị & Phân trang */}
            <BookingTable
                data={data}
                loading={loading}
                onPageChange={handlePageChange}
            />

            {/* 3. MODAL CHECK-IN (Dùng prop bookingSummary) */}
            {modalType === 'CHECK_IN' && selectedBooking && (
                <CheckInModal
                    bookingSummary={selectedBooking}
                    onClose={handleCloseModal}
                    onSuccess={fetchBookings} // Khi check-in xong tự load lại bảng
                />
            )}

            {/* 4. MODAL CHECK-OUT (Dùng prop booking)
            {modalType === 'CHECK_OUT' && selectedBooking && (
                <CheckOutModal
                    booking={selectedBooking}
                    onClose={handleCloseModal}
                    onSuccess={fetchBookings} // Khi check-out xong tự load lại bảng
                />
            )} */}
        </div>
    );
}