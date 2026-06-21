'use client';

import React, { useEffect, useState } from 'react';
import { Room } from '@/features/admin-catalog/types';
import { getAllRooms, updateRoomStatus } from '@/features/admin-catalog/services/room.api';

export default function AdminRoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        fetchRoomsData();
    }, []);

    const fetchRoomsData = async () => {
        try {
            setLoading(true);
            const data = await getAllRooms();
            setRooms(data);
        } catch (err: any) {
            setError(err.message || 'Lỗi hệ thống khi tải danh sách phòng');
        } finally {
            setLoading(false);
        }
    };

    // Hàm xử lý thay đổi nhanh trạng thái phòng vật lý
    const handleStatusChange = async (roomId: number, newStatus: string) => {
        try {
            await updateRoomStatus(roomId, newStatus);
            alert('Cập nhật trạng thái phòng thành công!');
            // Refresh dữ liệu cục bộ trên bảng
            setRooms(prevRooms =>
                prevRooms.map(room =>
                    room.id === roomId ? { ...room, physicalStatus: newStatus as any } : room
                )
            );
        } catch (err: any) {
            alert(err.message || 'Thao tác cập nhật thất bại.');
        }
    };

    // Hàm hiển thị màu sắc tương ứng với từng trạng thái dọn dẹp
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'clean':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'dirty':
                return 'bg-amber-100 text-amber-800 border border-amber-200';
            case 'maintenance':
                return 'bg-red-100 text-red-800 border border-red-200';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

            {/* TIÊU ĐỀ MAN HÌNH */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quản Lý Phòng Cụ Thể</h2>
                    <p className="text-sm text-gray-500 mt-1">Quản lý danh sách phòng vật lý, vị trí tầng và trạng thái vận hành buồng phòng.</p>
                </div>
            </div>

            {loading && <div className="text-center py-10 text-gray-500 font-medium">Đang tải danh sách phòng...</div>}
            {error && <div className="text-center py-10 text-red-500 font-medium">⚠️ {error}</div>}

            {/* BẢNG DỮ LIỆU PHÒNG */}
            {!loading && !error && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                                <th className="p-4 rounded-tl-lg">ID</th>
                                <th className="p-4">Số Phòng</th>
                                <th className="p-4">Vị Trí Tầng</th>
                                <th className="p-4">Loại Phòng</th>
                                <th className="p-4">Trạng Thái Vận Hành</th>
                                <th className="p-4 text-center rounded-tr-lg">Đổi Trạng Thái Nhanh</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-800">
                            {rooms.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">Chưa có dữ liệu phòng vật lý nào được cấu hình dưới Backend.</td>
                                </tr>
                            ) : (
                                rooms.map((room) => (
                                    <tr key={room.id} className="border-b border-gray-100 hover:bg-slate-50/50 transition">
                                        <td className="p-4 font-semibold text-gray-500">#{room.id}</td>
                                        <td className="p-4 font-bold text-gray-900 text-base">{room.roomNumber}</td>
                                        <td className="p-4 font-medium text-gray-600">Tầng {room.floor}</td>
                                        <td className="p-4">
                                            <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded font-medium border border-blue-100">
                                                {room.roomTypeName || `ID Loại: ${room.roomTypeId}`}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${getStatusBadge(room.physicalStatus)}`}>
                                                {room.physicalStatus === 'clean' && '✨ Sạch Sẽ'}
                                                {room.physicalStatus === 'dirty' && '🧹 Chưa Dọn'}
                                                {room.physicalStatus === 'maintenance' && '🛠️ Bảo Trì'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <select
                                                value={room.physicalStatus}
                                                onChange={(e) => handleStatusChange(room.id, e.target.value)}
                                                className="p-1.5 text-xs border border-gray-300 rounded bg-gray-50 text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                                            >
                                                <option value="clean">Đặt: Sạch Sẽ</option>
                                                <option value="dirty">Đặt: Chưa Dọn</option>
                                                <option value="maintenance">Đặt: Bảo Trì</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}