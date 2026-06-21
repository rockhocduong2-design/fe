'use client';

import React, { useEffect, useState } from 'react';
import { ServiceResponse } from '@/features/admin-services/types';
import { getAllServices } from '@/features/admin-services/services/service.api';

export default function AdminServicesPage() {
    const [services, setServices] = useState<ServiceResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const data = await getAllServices();
            setServices(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh]">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quản Lý Dịch Vụ Mở Rộng</h2>
                    <p className="text-sm text-gray-500 mt-1">Danh sách các dịch vụ phụ trợ cung cấp cho khách lưu trú tại khách sạn.</p>
                </div>
                <button
                    onClick={() => alert('Vui lòng tạo API POST /api/v1/admin/services trên Backend trước!')}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition shadow-md"
                >
                    + Thêm Dịch Vụ Mới
                </button>
            </div>

            {/* HIỂN THỊ TRẠNG THÁI TẢI DỮ LIỆU */}
            {loading && <div className="text-center py-12 text-gray-500 font-medium">Đang tải dữ liệu dịch vụ...</div>}
            {error && <div className="text-center py-12 text-red-500 font-medium">⚠️ {error}</div>}

            {/* BẢNG DANH SÁCH DỊCH VỤ */}
            {!loading && !error && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                                <th className="p-4 rounded-tl-lg">ID</th>
                                <th className="p-4">Tên Dịch Vụ</th>
                                <th className="p-4">Đơn Vị Tính</th>
                                <th className="p-4">Đơn Giá</th>
                                <th className="p-4 text-center rounded-tr-lg">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-800">
                            {services.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">
                                        Chưa có dịch vụ nào được cấu hình trên hệ thống.
                                    </td>
                                </tr>
                            ) : (
                                services.map((service) => (
                                    <tr key={service.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                                        <td className="p-4 font-semibold text-gray-500">#{service.id}</td>

                                        <td className="p-4">
                                            <p className="font-bold text-gray-900 text-base">{service.name}</p>
                                        </td>

                                        <td className="p-4">
                                            <span className="bg-gray-100 text-gray-700 text-xs font-bold px-2.5 py-1 rounded">
                                                {service.unit}
                                            </span>
                                        </td>

                                        <td className="p-4 font-black text-emerald-600 text-base">
                                            {service.price.toLocaleString('vi-VN')} đ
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