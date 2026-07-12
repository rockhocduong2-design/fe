'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getRoomTypeByIdForAdmin, updateRoomTypeForAdmin } from '@/features/admin-catalog/services/roomType.api';
import { getAllAmenities } from '@/features/admin-amenities/services/amenity.api';
import { AdminRoomTypeDetail, UpdateRoomTypePayload } from '@/features/admin-catalog/types';
import RoomGalleryManager from '@/features/admin-catalog/components/RoomGalleryManager';
import Can from '@/components/ui/Can';
import {AmenityResponse} from '@/features/admin-amenities/types'

export default function AdminRoomTypeEditPage() {
    const params = useParams();
    const router = useRouter();
    const roomId = params?.id as string;

    const [room, setRoom] = useState<AdminRoomTypeDetail | null>(null);
    const [masterAmenities, setMasterAmenities] = useState<AmenityResponse[]>([]);
    
    // State cho Form
    const [formData, setFormData] = useState({
        name: '',
        basePrice: 0,
        maxAdults: 2,
        maxChildren: 0,
        bedDescription: '',
        sizeSqm: 0,
        description: '',
        status: 'ACTIVE'
    });
    const [selectedAmenityIds, setSelectedAmenityIds] = useState<number[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [roomData, amenitiesList] = await Promise.all([
                getRoomTypeByIdForAdmin(roomId),
                getAllAmenities().catch(() => [])
            ]);
            setRoom(roomData);
            setFormData({
                name: roomData.name,
                basePrice: roomData.basePrice,
                maxAdults: roomData.maxAdults,
                maxChildren: roomData.maxChildren,
                bedDescription: roomData.bedDescription,
                sizeSqm: roomData.sizeSqm,
                description: roomData.description || '',
                status: roomData.status || 'ACTIVE'
            });
            setSelectedAmenityIds(roomData.amenityIds || []);
            setMasterAmenities(amenitiesList);
        } catch (err: any) {
            alert('Lỗi tải dữ liệu: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (roomId) loadData(); }, [roomId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!room) return;
        setSaving(true);
        try {
            const payload: UpdateRoomTypePayload = {
                ...formData,
                slug: room.slug, // Giữ slug cũ
                amenityIds: selectedAmenityIds
            };
            await updateRoomTypeForAdmin(roomId, payload);
            alert('Cập nhật thành công!');
            router.push(`/portal/room-types/${roomId}`);
        } catch (err: any) {
            alert('Lỗi lưu: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-12 text-center">Đang tải...</div>;
    if (!room) return <div className="p-12 text-center text-red-500">Không tìm thấy dữ liệu!</div>;

    return (
        <form onSubmit={handleSubmit} className="max-w-8xl mx-auto space-y-6 pb-12">
            
            {/* 1. HEADER - Giữ layout giống Detail */}
            <div className="flex justify-between items-center bg-white p-6 rounded-xl border shadow-xs">
                <div className="flex items-center gap-3">
                    <Link href={`/portal/room-types/${roomId}`} className="bg-gray-100 p-2 rounded-lg">←</Link>
                    <h1 className="text-2xl font-bold">Chỉnh sửa: {formData.name}</h1>
                </div>
                <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700">
                    {saving ? 'Đang lưu...' : '💾 Lưu Thay Đổi'}
                </button>
            </div>

            {/* 2. GRID 4 CỘT - Giữ layout giống Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                {/* CỘT TRÁI (3 PHẦN) */}
                <div className="lg:col-span-3 space-y-6">
                    
                    {/* Input Thông số */}
                    <div className="bg-white p-6 rounded-xl border shadow-xs space-y-4">
                        <h3 className="font-bold border-b pb-3">⚙️ Thông Số Kỹ Thuật</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <label className="block text-xs font-bold text-gray-500">Tên Hạng Phòng
                                <input className="w-full border p-2 mt-1 rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </label>
                            <label className="block text-xs font-bold text-gray-500">Diện Tích (m²)
                                <input type="number" className="w-full border p-2 mt-1 rounded" value={formData.sizeSqm} onChange={e => setFormData({...formData, sizeSqm: Number(e.target.value)})} />
                            </label>
                            <label className="block text-xs font-bold text-gray-500">Người Lớn
                                <input type="number" className="w-full border p-2 mt-1 rounded" value={formData.maxAdults} onChange={e => setFormData({...formData, maxAdults: Number(e.target.value)})} />
                            </label>
                            <label className="block text-xs font-bold text-gray-500">Trẻ Em
                                <input type="number" className="w-full border p-2 mt-1 rounded" value={formData.maxChildren} onChange={e => setFormData({...formData, maxChildren: Number(e.target.value)})} />
                            </label>
                        </div>
                    </div>

                    {/* Checkbox Tiện ích */}
                    <div className="bg-white p-6 rounded-xl border shadow-xs">
                        <h3 className="font-bold mb-4">🎯 Tiện Ích</h3>
                        <div className="flex flex-wrap gap-2">
                            {masterAmenities.map(am => (
                                <button
                                    key={am.id}
                                    type="button"
                                    onClick={() => setSelectedAmenityIds(prev => prev.includes(am.id) ? prev.filter(i => i !== am.id) : [...prev, am.id])}
                                    className={`px-3 py-1 rounded text-sm border ${selectedAmenityIds.includes(am.id) ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
                                >
                                    {am.icon} {am.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Mô tả */}
                    <div className="bg-white p-6 rounded-xl border shadow-xs">
                        <h3 className="font-bold mb-4">📝 Mô Tả</h3>
                        <textarea className="w-full border p-2 rounded" rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    </div>

                    {/* Gallery Manager */}
                    <RoomGalleryManager roomTypeId={Number(roomId)} initialImages={room.imageUrls} onRefresh={loadData} />
                </div>

                {/* CỘT PHẢI (1 PHẦN) */}
                <div className="lg:col-span-1 h-fit lg:sticky lg:top-6">
                    <div className="bg-white p-6 rounded-xl border shadow-xs space-y-4">
                        <h3 className="font-bold border-b pb-3">💰 Giá & Trạng Thái</h3>
                        <label className="block text-xs font-bold text-gray-500">Giá (VNĐ)
                            <input type="number" className="w-full border p-2 mt-1 rounded" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: Number(e.target.value)})} />
                        </label>
                        <label className="block text-xs font-bold text-gray-500">Trạng Thái
                            <select className="w-full border p-2 mt-1 rounded" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                <option value="ACTIVE">ACTIVE</option>
                                <option value="INACTIVE">INACTIVE</option>
                            </select>
                        </label>
                    </div>
                </div>

            </div>
        </form>
    );
}