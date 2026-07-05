import React, { Suspense } from 'react';
import RoomDetailContent from '@/features/public-catalog/components/RoomDetailContent';

export default function RoomDetailPage() {
    return (
        <Suspense fallback={<div className="p-20 text-center text-gray-500 animate-pulse">Đang nạp dữ liệu hệ thống...</div>}>
            <RoomDetailContent />
        </Suspense>
    );
}