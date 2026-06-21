'use client';

import React from 'react';
import SearchBar from './SearchBar';
import RoomCard from './RoomCard';
import { useSearch } from '../hooks/useSearch';

export default function SearchSection() {
    // Gọi các trạng thái và hàm xử lý từ Custom Hook ra để dùng
    const { rooms, loading, apiError, hasSearched, searchRooms } = useSearch();

    return (
        <>
            {/* Component Thanh Bộ Lọc nhập ngày nhận/trả phòng */}
            <SearchBar onSearch={searchRooms} />

            {/* Khu vực hiển thị danh sách phòng trống hoặc thông báo trạng thái */}
            <main className="flex-grow max-w-4xl mx-auto px-4 py-16 w-full">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">Kết quả tra cứu phòng trống</h2>
                    <p className="text-gray-500 text-sm mt-1">Danh sách phòng đáp ứng lịch trình của bạn tự động cập nhật từ hệ thống.</p>
                </div>

                {/* LOADING STAGE */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="text-gray-500 text-sm mt-4 font-medium animate-pulse">Đang quét kiểm tra quỹ phòng trống...</p>
                    </div>
                )}

                {/* BACKEND ERROR */}
                {apiError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center shadow-sm">
                        <p className="font-semibold">⚠️ {apiError}</p>
                    </div>
                )}

                {/* TRẠNG THÁI BAN ĐẦU */}
                {!loading && !apiError && !hasSearched && (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-16 text-center text-gray-400 bg-white shadow-sm">
                        <p className="text-gray-600 font-medium text-base">Vui lòng nhập ngày nhận phòng và ngày trả phòng</p>
                    </div>
                )}

                {/* HẾT PHÒNG TRỐNG */}
                {!loading && !apiError && hasSearched && rooms.length === 0 && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 p-8 rounded-xl text-center shadow-sm">
                        <p className="font-bold">🚫 Hết phòng trống phù hợp trong khoảng thời gian này!</p>
                    </div>
                )}

                {/* RENDER KẾT QUẢ THÀNH CÔNG */}
                {!loading && !apiError && rooms.length > 0 && (
                    <div className="space-y-4">
                        {rooms.map((roomItem) => (
                            <RoomCard key={roomItem.id} room={roomItem} />
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}