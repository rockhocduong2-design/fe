'use client';

import React, { useEffect, useState } from 'react';
import { AmenityResponse } from '@/features/admin-amenities/types';
import { getAllAmenities } from '@/features/admin-amenities/services/amenity.api';

export default function AdminAmenitiesPage() {
    const [amenities, setAmenities] = useState<AmenityResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const data = await getAllAmenities();
            setAmenities(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh]">

            {/* HEADER & THANH CÔNG CỤ */}
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quản Lý Tiện Ích Phòng</h2>
                    <p className="text-sm text-gray-500 mt-1">Thiết lập danh mục các tiện nghi đi kèm (Wifi, Ban công, Bồn tắm...).</p>
                </div>
                <button
                    onClick={() => alert('Vui lòng tạo API POST /api/v1/admin/amenities trên Backend trước!')}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition shadow-md"
                >
                    + Thêm Tiện Ích Mới
                </button>
            </div>

            {/* TRẠNG THÁI TẢI DỮ LIỆU */}
            {loading && <div className="text-center py-12 text-gray-500 font-medium">Đang tải danh mục tiện ích...</div>}
            {error && <div className="text-center py-12 text-red-500 font-medium">⚠️ {error}</div>}

            {/* BẢNG DANH SÁCH TIỆN ÍCH */}
            {!loading && !error && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                                <th className="p-4 rounded-tl-lg w-24">ID</th>
                                <th className="p-4 w-32 text-center">Biểu tượng</th>
                                <th className="p-4">Tên Tiện Ích</th>
                                <th className="p-4 text-center rounded-tr-lg">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-800">
                            {amenities.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-gray-400">
                                        Chưa có tiện ích nào được cấu hình trong cơ sở dữ liệu.
                                    </td>
                                </tr>
                            ) : (
                                amenities.map((amenity) => (
                                    <tr key={amenity.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                                        <td className="p-4 font-semibold text-gray-500">#{amenity.id}</td>

                                        <td className="p-4 text-center">
                                            <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-50 text-blue-600 rounded-lg text-xl shadow-sm border border-blue-100">
                                                {amenity.icon}
                                            </div>
                                        </td>

                                        <td className="p-4">
                                            <p className="font-bold text-gray-900 text-base">{amenity.name}</p>
                                        </td>

                                        <td className="p-4 text-center space-x-2">
                                            <button className="bg-amber-100 text-amber-700 hover:bg-amber-200 px-3 py-1.5 rounded text-xs font-semibold transition">
                                                Sửa
                                            </button>
                                            <button className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded text-xs font-semibold transition">
                                                Xóa
                                            </button>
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