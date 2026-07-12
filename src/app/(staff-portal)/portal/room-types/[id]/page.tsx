'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminRoomTypeDetail } from '@/features/admin-catalog/types';
import { getRoomTypeByIdForAdmin } from '@/features/admin-catalog/services/roomType.api';
import Can from '@/components/ui/Can';

import { getAllAmenities } from '@/features/admin-amenities/services/amenity.api';
import { AmenityResponse } from '@/features/admin-amenities/types';
import { PERMISSIONS } from '@/types/permissions';

export default function AdminRoomTypeDetailPage() {
    const params = useParams();
    const roomId = params?.id as string;

    const [room, setRoom] = useState<AdminRoomTypeDetail | null>(null);
    const [masterAmenities, setMasterAmenities] = useState<AmenityResponse[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Sắp xếp ảnh theo sortOrder tăng dần
    const sortedImages = room?.imageUrls
        ? [...room.imageUrls].sort((a, b) => a.sortOrder - b.sortOrder)
        : [];

    useEffect(() => {
        if (!roomId) return;

        const fetchDetail = async () => {
            try {
                setLoading(true);

                const [roomData, amenitiesList] = await Promise.all([
                    getRoomTypeByIdForAdmin(roomId),
                    getAllAmenities().catch(() => [])
                ]);

                setRoom(roomData);
                setMasterAmenities(amenitiesList);

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [roomId]);

    if (loading) {
        return <div className="p-12 text-center text-gray-500 font-medium">Đang tải chi tiết loại phòng...</div>;
    }

    if (error || !room) {
        return (
            <div className="p-12 text-center space-y-4">
                <p className="text-red-500 font-bold text-lg">⚠️ {error || 'Không tìm thấy dữ liệu phòng!'}</p>
                <Link href="/portal/room-types" className="inline-block bg-slate-800 text-white px-4 py-2 rounded-lg text-sm">
                    ← Quay lại danh sách
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-8xl mx-auto space-y-6 pb-12 ">

            {/* 1. HEADER & THANH ĐIỀU HƯỚNG */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
                <div className="flex items-center gap-3">
                    <Link
                        href="/portal/room-types"
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-10 h-10 rounded-lg flex items-center justify-center font-bold transition shrink-0"
                        title="Quay lại danh sách"
                    >
                        ←
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="bg-blue-600 text-white font-black text-xs px-2.5 py-1 rounded shadow-2xs">
                                {room.code}
                            </span>
                            <h1 className="text-2xl font-bold text-gray-900">{room.name}</h1>
                        </div>
                        <p className="text-gray-400 text-xs font-mono mt-1">/{room.slug}</p>
                    </div>
                </div>

                {/* Nút thao tác nhanh */}
                <div className="flex gap-2 w-full sm:w-auto justify-end">
                    <Can perform={PERMISSIONS.ROOM_TYPE_UPDATE}>
                        <Link href={`/portal/room-types/${room.id}/edit`}>
                            <button
                                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded-lg text-sm transition shadow-xs cursor-pointer"
                            >
                                ✏️ Chỉnh Sửa
                            </button>
                        </Link>
                    </Can>
                </div>
            </div>

            {/* 2. KHU VỰC THÔNG TIN CHI TIẾT (GRID 2 CỘT) */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* CỘT TRÁI CHIẾM 3 PHẦN (75% chiều rộng) */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Nửa bên trái: Thông số kỹ thuật */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Nửa bên trái: Thông số kỹ thuật */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-4">
                            <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-3">⚙️ Thông Số Kỹ Thuật</h3>

                            <div className="grid grid-cols-2 gap-4 text-sm my-auto">
                                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                                    <p className="text-xs text-gray-400 font-medium">DIỆN TÍCH</p>
                                    <p className="text-lg font-black text-slate-700 mt-1">{room.sizeSqm} m²</p>
                                </div>

                                <div className="bg-blue-50/60 p-3.5 rounded-lg border border-blue-100">
                                    <p className="text-xs text-blue-400 font-medium">SỨC CHỨA</p>
                                    <p className="text-sm font-bold text-blue-900 mt-1">
                                        {room.maxAdults} Lớn {room.maxChildren > 0 && `• ${room.maxChildren} Nhỏ`}
                                    </p>
                                </div>

                                <div className="bg-purple-50 p-3.5 rounded-lg border border-purple-100 col-span-2">
                                    <p className="text-xs text-purple-400 font-medium">GIƯỜNG NGỦ</p>
                                    <p className="text-sm font-bold text-purple-950 mt-1" title={room.bedDescription}>
                                        🛏️ {room.bedDescription}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Nửa bên phải: Tiện ích đi kèm */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs flex flex-col space-y-4">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                                <h3 className="text-base font-bold text-gray-800">🎯 Tiện Ích Đi Kèm ({room.amenityIds?.length || 0})</h3>
                            </div>

                            {!room.amenityIds || room.amenityIds.length === 0 ? (
                                <div className="py-8 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-sm my-auto">
                                    Chưa gắn tiện ích nào.
                                </div>
                            ) : (
                                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                                    {room.amenityIds.map((id) => {
                                        const amenity = masterAmenities.find(item => item.id === id);
                                        return (
                                            <div
                                                key={id}
                                                className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-900 border border-sky-200 px-2.5 py-1 rounded-md text-xs font-bold"
                                            >
                                                <span>{amenity ? amenity.icon : '✨'}</span>
                                                <span>{amenity ? amenity.name : `#${id}`}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </div>


                    {/* Khối Mô tả chi tiết */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-3">
                        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-3">📝 Giới Thiệu / Mô Tả</h3>
                        <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                            {room.description || <span className="italic text-gray-400">Chưa có thông tin mô tả cho phòng này.</span>}
                        </p>
                    </div>

                    {/* Khối Gallery Hình ảnh */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h3 className="text-base font-bold text-gray-800">🖼️ Thư Viện Hình Ảnh ({sortedImages.length})</h3>
                            <span className="text-xs text-gray-400">Được sắp xếp theo thứ tự hiển thị</span>
                        </div>

                        {sortedImages.length === 0 ? (
                            <div className="py-8 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-sm">
                                Loại phòng này chưa được tải lên hình ảnh nào.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {sortedImages.map((img) => (
                                    <div key={img.id} className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-100 aspect-4/3 shadow-xs">
                                        <img
                                            src={img.imageUrl}
                                            alt="Room image"
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                        />

                                        {/* Nhãn THUMBNAIL (Ảnh bìa) */}
                                        {img.isThumbnail && (
                                            <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded shadow-md uppercase tracking-wider">
                                                ★ Ảnh Bìa
                                            </span>
                                        )}

                                        {/* Thứ tự */}
                                        <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white font-mono text-[10px] px-1.5 py-0.5 rounded">
                                            #{img.sortOrder}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>


                {/* CỘT PHẢI (1/3): THÔNG TIN GIÁ & TRẠNG THÁI */}
                <div className="space-y-6 h-full">

                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-5">
                        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-3">💰 Giá & Trạng Thái</h3>

                        {/* Giá niêm yết */}
                        <div>
                            <p className="text-xs text-gray-400 font-medium">GIÁ GỐC (BASE PRICE)</p>
                            <p className="text-2xl font-black text-emerald-600 mt-1">
                                {room.basePrice.toLocaleString('vi-VN')} <span className="text-sm font-normal text-gray-500">VNĐ / đêm</span>
                            </p>
                        </div>

                        {/* Trạng thái kinh doanh */}
                        <div className="pt-2">
                            <p className="text-xs text-gray-400 font-medium mb-1.5">TRẠNG THÁI HOẠT ĐỘNG</p>
                            {!room.status ? (
                                <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full font-bold">N/A</span>
                            ) : room.status.toLowerCase() === 'active' ? (
                                <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1 rounded-full font-bold uppercase">
                                    <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
                                    Đang Kinh Doanh
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 text-xs px-3 py-1 rounded-full font-bold uppercase">
                                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                                    Tạm Ngừng
                                </span>
                            )}
                        </div>

                        {/* ID Hệ thống */}
                        <div className="border-t border-gray-100 pt-4">
                            <div className="flex justify-between text-xs text-gray-400 font-mono">
                                <span>System ID:</span>
                                <span>#{room.id}</span>
                            </div>
                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
}