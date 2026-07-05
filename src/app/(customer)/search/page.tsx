'use client';

import React, { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SearchBar from '@/features/search-rooms/components/SearchBar';
import RoomCard from '@/features/search-rooms/components/RoomCard';
import { useSearch } from '@/features/search-rooms/hooks/useSearch';

// Tách riêng logic xử lý params để bọc Suspense (Quy tắc của Next.js 13+)
function SearchPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { rooms, loading, apiError, hasSearched, searchRooms } = useSearch();

    // 1. Lấy dữ liệu từ URL
    const checkInUrl = searchParams.get('checkIn') || '';
    const checkOutUrl = searchParams.get('checkOut') || '';
    const adultsUrl = Number(searchParams.get('adults')) || 2;
    const childrenUrl = Number(searchParams.get('children')) || 0;

    // 2. Vừa vào trang là tự động gọi API tìm kiếm liền
    useEffect(() => {
        if (checkInUrl && checkOutUrl) {
            searchRooms({
                checkIn: checkInUrl,
                checkOut: checkOutUrl,
                adults: adultsUrl,
                children: childrenUrl
            });
        }
    }, [checkInUrl, checkOutUrl, adultsUrl, childrenUrl]);

    // 3. Nếu khách muốn đổi ngày ngay tại trang này -> Cập nhật lại URL
    const handleUpdateSearch = (searchData: any) => {
        const params = new URLSearchParams({
            checkIn: searchData.checkIn,
            checkOut: searchData.checkOut,
            adults: searchData.adults.toString(),
            children: searchData.children.toString(),
        });
        router.push(`/search?${params.toString()}`);
    };

    return (
        <div className="bg-gray-50 min-h-screen pb-16">

            {/* Thanh màu nền nhỏ cho header của trang Search */}
            <div className="bg-slate-900 h-28 w-full"></div>

            {/* Gọi lại SearchBar, truyền defaultValues để Form không bị trống */}
            <SearchBar
                onSearch={handleUpdateSearch}
                defaultValues={{ checkIn: checkInUrl, checkOut: checkOutUrl, adults: adultsUrl, children: childrenUrl }}
            />

            {/* KHU VỰC HIỂN THỊ KẾT QUẢ (Bê từ SearchSection cũ sang) */}
            <main className="max-w-4xl mx-auto px-4 mt-12 w-full">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">Kết quả tra cứu</h2>
                    <p className="text-gray-500 text-sm mt-1">Các phòng phù hợp từ {checkInUrl} đến {checkOutUrl}</p>
                </div>

                {loading && (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="text-gray-500 text-sm mt-4 font-medium animate-pulse">Đang quét kiểm tra quỹ phòng...</p>
                    </div>
                )}

                {apiError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center shadow-sm">
                        <p className="font-semibold">⚠️ {apiError}</p>
                    </div>
                )}

                {!loading && !apiError && hasSearched && rooms.length === 0 && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 p-8 rounded-xl text-center shadow-sm">
                        <p className="font-bold">🚫 Hết phòng trống phù hợp trong khoảng thời gian này!</p>
                    </div>
                )}

                {!loading && !apiError && rooms.length > 0 && (
                    <div className="space-y-4">
                        {rooms.map((roomItem) => (
                            <RoomCard key={roomItem.id} room={roomItem} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

// Hàm bao bọc chính cho Route
export default function SearchPage() {
    return (
        <Suspense fallback={<div className="text-center p-24">Đang tải cấu hình tìm kiếm...</div>}>
            <SearchPageContent />
        </Suspense>
    );
}