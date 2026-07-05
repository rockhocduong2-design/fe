'use client';

import React, { useState } from 'react';
import { RoomImageDTO } from '../types';
// 1. Bổ sung import hàm updateRoomTypeImage đã viết sẵn bên api
import { addRoomTypeImage, deleteRoomTypeImage, updateRoomTypeImage } from '../services/roomType.api';

interface RoomGalleryManagerProps {
    roomTypeId: number;
    initialImages: RoomImageDTO[];
    onRefresh: () => void;
}

export default function RoomGalleryManager({ roomTypeId, initialImages, onRefresh }: RoomGalleryManagerProps) {
    const [loading, setLoading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        try {
            await addRoomTypeImage(roomTypeId, file);
            onRefresh();
        } catch (error: any) {
            alert(error.message || 'Có lỗi xảy ra khi tải ảnh');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (imageId: number) => {
        if (!confirm('Bạn có chắc muốn xóa ảnh này?')) return;
        setLoading(true);
        try {
            await deleteRoomTypeImage(roomTypeId, imageId);
            onRefresh();
        } catch (error: any) {
            alert(error.message || 'Xóa ảnh thất bại');
        } finally {
            setLoading(false);
        }
    };

    // 2. HÀM MỚI: Xử lý khi Admin bấm nút "★ Đặt làm ảnh bìa"
    const handleSetThumbnail = async (img: RoomImageDTO) => {
        if (img.isThumbnail) return; // Đã là ảnh bìa rồi thì chặn bấm lặp lại

        setLoading(true);
        try {
            await updateRoomTypeImage(roomTypeId, img.id, {
                isThumbnail: true,
                sortOrder: img.sortOrder // Giữ nguyên vị trí sắp xếp hiện tại
            });
            onRefresh(); // Bắt trang cha đọc lại DB để đổi huy hiệu ảnh bìa sang ảnh mới
        } catch (error: any) {
            alert(error.message || 'Cập nhật ảnh bìa thất bại!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-white rounded-xl shadow-xs border mt-6 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">🖼️ Thư viện hình ảnh ({initialImages.length})</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Rà chuột vào ảnh để đặt làm hình nền chính hoặc xóa.</p>
                </div>
                {loading && <span className="text-xs font-bold text-blue-600 animate-pulse">Đang đồng bộ máy chủ...</span>}
            </div>

            {/* Lưới ảnh được nâng cấp */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {initialImages.map((img) => (
                    <div key={img.id} className="relative group border border-gray-200 rounded-xl overflow-hidden h-36 bg-gray-50 shadow-2xs">
                        <img src={img.imageUrl} alt="Room" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />

                        {/* THANH NÚT THAO TÁC (Chỉ hiện khi hover chuột) */}
                        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                            {!img.isThumbnail && (
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => handleSetThumbnail(img)}
                                    title="Chọn ảnh này làm ảnh bìa"
                                    className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] px-2.5 py-1 rounded-lg font-bold shadow-md cursor-pointer transition active:scale-95"
                                >
                                    ★ Đặt làm bìa
                                </button>
                            )}

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => handleDelete(img.id)}
                                title="Xóa vĩnh viễn"
                                className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded-lg font-bold shadow-md cursor-pointer transition active:scale-95"
                            >
                                ✕
                            </button>
                        </div>

                        {/* HUY HIỆU ẢNH BÌA */}
                        {img.isThumbnail && (
                            <span className="absolute bottom-2 left-2 bg-emerald-600 text-white text-[10px] px-2.5 py-1 rounded-md font-black uppercase tracking-wider shadow-md pointer-events-none">
                                ★ Ảnh bìa chính
                            </span>
                        )}
                    </div>
                ))}
            </div>

            {/* Khu vực chọn tải lên */}
            <div className="border-t border-gray-100 pt-4">
                <label className={`cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm transition ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-slate-800 hover:bg-black'}`}>
                    <span>+ Tải thêm ảnh mới</span>
                    <input
                        type="file"
                        className="hidden"
                        onChange={handleUpload}
                        disabled={loading}
                        accept="image/png, image/jpeg, image/webp"
                    />
                </label>
            </div>
        </div>
    );
}