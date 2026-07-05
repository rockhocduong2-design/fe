'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchClient } from '@/core/fetchClient';
import { PublicRoomTypeSummary } from '../types';

export default function FeaturedRooms() {
    const [rooms, setRooms] = useState<PublicRoomTypeSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const response = await fetchClient('/public/room-types', { method: 'GET' });
                if (!response.ok) throw new Error('Không thể tải danh sách hạng phòng');
                const data = await response.json();
                setRooms(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchRooms();
    }, []);

    if (loading) return <div className="text-center py-12 text-gray-500">Đang tải danh sách phòng...</div>;
    if (error) return <div className="text-center py-12 text-red-500">⚠️ {error}</div>;
    if (rooms.length === 0) return <div className="text-center py-12 text-gray-500">Hiện tại chưa có phòng nào trống.</div>;

    return (
        <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-slate-800">Khám Phá Các Hạng Phòng</h2>
                <p className="text-gray-500 mt-2">Trải nghiệm không gian nghỉ dưỡng đẳng cấp và tiện nghi</p>
            </div>

            <div className="space-y-6">
                {rooms.map((room) => (
                    <div key={room.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col md:flex-row group">

                        {/* Cột Trái: Ảnh Đại Diện */}
                        <div className="md:w-2/5 h-64 md:h-auto relative overflow-hidden shrink-0">
                            <img
                                src={room.thumbnailUrl || 'https://placehold.co/600x400?text=No+Image'}
                                alt={room.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>

                        {/* Cột Phải: Thông tin chi tiết */}
                        <div className="p-6 flex flex-col justify-between flex-grow">
                            <div>
                                <div className="flex justify-between items-start">
                                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{room.name}</h3>
                                    <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-2.5 py-1 rounded border border-emerald-200 shrink-0">
                                        Đang mở bán
                                    </span>
                                </div>

                                {/* Thông số kỹ thuật */}
                                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <span className="flex items-center gap-1">📐 {room.sizeSqm}m²</span>
                                    <span className="flex items-center gap-1">👥 {room.maxAdults} Người lớn {room.maxChildren > 0 && `, ${room.maxChildren} Trẻ em`}</span>
                                    <span className="flex items-center gap-1">🛏️ {room.bedDescription}</span>
                                </div>

                                {/* Tiện ích nổi bật (Hiển thị tối đa 4 cái cho đỡ rối) */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {room.amenities.slice(0, 4).map(am => (
                                        <span key={am.id} className="text-xs font-medium bg-white border border-gray-200 text-gray-600 px-2 py-1 rounded-md flex items-center gap-1 shadow-2xs">
                                            {am.icon} {am.name}
                                        </span>
                                    ))}
                                    {room.amenities.length > 4 && (
                                        <span className="text-xs font-medium text-blue-600 px-1 py-1">+{room.amenities.length - 4} tiện ích khác</span>
                                    )}
                                </div>

                                {/* Mô tả ngắn */}
                                <p className="text-sm text-gray-500 line-clamp-2">{room.description}</p>
                            </div>

                            {/* Giá và Nút bấm */}
                            <div className="flex items-end justify-between mt-6 pt-4 border-t border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Giá mỗi đêm từ</p>
                                    <p className="text-2xl font-black text-amber-600">
                                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.basePrice)}
                                    </p>
                                </div>
                                <Link
                                    href={`/room-types/${room.slug}`}
                                    className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold transition shadow-md"
                                >
                                    Xem Chi Tiết
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}