'use client';

import React, { useEffect, useState } from 'react';
import { DynamicPriceResponse, CreateDynamicPriceRequest, RoomTypeOption } from '@/features/admin-dynamic-prices/types';
import { getAllDynamicPrices, createDynamicPrice, getRoomTypesForSelect } from '@/features/admin-dynamic-prices/services/dynamicPrice.api';

export default function AdminDynamicPricesPage() {
    const [prices, setPrices] = useState<DynamicPriceResponse[]>([]);
    const [roomTypes, setRoomTypes] = useState<RoomTypeOption[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Trạng thái Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<CreateDynamicPriceRequest>({
        roomTypeId: 0,
        startDate: '',
        endDate: '',
        price: 0,
        description: ''
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [fetchedPrices, fetchedRoomTypes] = await Promise.all([
                getAllDynamicPrices(),
                getRoomTypesForSelect()
            ]);
            setPrices(fetchedPrices);
            setRoomTypes(fetchedRoomTypes);

            // Chọn mặc định loại phòng đầu tiên nếu có
            if (fetchedRoomTypes.length > 0) {
                setFormData(prev => ({ ...prev, roomTypeId: fetchedRoomTypes[0].id }));
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (new Date(formData.endDate) < new Date(formData.startDate)) {
            alert('Ngày kết thúc không được nhỏ hơn ngày bắt đầu!');
            return;
        }

        setIsSubmitting(true);
        try {
            await createDynamicPrice(formData);
            alert('Tạo cấu hình giá linh hoạt thành công!');
            setIsModalOpen(false);
            fetchInitialData(); // Load lại bảng
            // Reset form
            setFormData({
                roomTypeId: roomTypes.length > 0 ? roomTypes[0].id : 0,
                startDate: '', endDate: '', price: 0, description: ''
            });
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Hàm fomat ngày tháng DD/MM/YYYY
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh]">

            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quản Lý Giá Linh Hoạt</h2>
                    <p className="text-sm text-gray-500 mt-1">Thiết lập phụ thu, giảm giá theo các dịp Lễ Tết hoặc sự kiện đặc biệt.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition shadow-md"
                >
                    + Thêm Giá Linh Hoạt
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 text-gray-500 font-medium">Đang tải dữ liệu...</div>
            ) : error ? (
                <div className="text-center py-10 text-red-500 font-medium">⚠️ {error}</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                                <th className="p-4 rounded-tl-lg">ID</th>
                                <th className="p-4">Loại Phòng Áp Dụng</th>
                                <th className="p-4">Thời Gian Áp Dụng</th>
                                <th className="p-4">Sự Kiện / Lễ Tết</th>
                                <th className="p-4">Mức Giá Mới</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-800">
                            {prices.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">Chưa có lịch cấu hình giá nào được thiết lập.</td>
                                </tr>
                            ) : (
                                prices.map((item) => (
                                    <tr key={item.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                                        <td className="p-4 font-semibold text-gray-500">#{item.id}</td>
                                        <td className="p-4 font-bold text-blue-600">{item.roomTypeName}</td>
                                        <td className="p-4 font-medium text-gray-700">
                                            Từ <span className="text-blue-600">{formatDate(item.startDate)}</span> <br />
                                            Đến <span className="text-red-500">{formatDate(item.endDate)}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded border border-amber-200">
                                                {item.description}
                                            </span>
                                        </td>
                                        <td className="p-4 font-black text-emerald-600 text-base">
                                            {item.price.toLocaleString('vi-VN')} đ
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* POPUP FORM TẠO GIÁ MỚI */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-800">Thiết Lập Giá Linh Hoạt</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl">&times;</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Loại Phòng Áp Dụng (*)</label>
                                <select
                                    required
                                    value={formData.roomTypeId}
                                    onChange={e => setFormData({ ...formData, roomTypeId: Number(e.target.value) })}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-medium bg-gray-50 text-gray-900"
                                >
                                    {roomTypes.map(rt => (
                                        <option key={rt.id} value={rt.id}>{rt.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Ngày Bắt Đầu (*)</label>
                                    <input required type="date" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Ngày Kết Thúc (*)</label>
                                    <input required type="date" min={formData.startDate} value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Mức Giá Mới (VNĐ) (*)</label>
                                <input required type="number" min="0" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="800000" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Lý do phụ thu / giảm giá (*)</label>
                                <input required type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Vd: Phụ thu dịp Lễ 30/4 - 1/5" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                            </div>

                            <div className="flex justify-end pt-4 border-t border-gray-100 mt-6 gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition">Hủy</button>
                                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400">
                                    {isSubmitting ? 'Đang lưu...' : 'Lưu Cấu Hình Giá'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}