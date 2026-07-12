'use client';

import React, { useState } from 'react';
import { fetchClient } from '@/core/fetchClient'; // Tùy chỉnh đường dẫn nếu cần

// Khai báo kiểu dữ liệu khớp chính xác với PublicBookingResponseDTO.java của bạn
interface PublicBookingResult {
    bookingCode: string;
    guestFullName: string;
    checkInDate: string;
    checkOutDate: string;
    totalAmount: number;
    paymentStatus: string;
    status: string;
    bookedRoomTypes: string[];
}

export default function BookingLookupPage() {
    const [bookingCode, setBookingCode] = useState('');
    const [email, setEmail] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<PublicBookingResult | null>(null);

    const handleLookup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setResult(null);

        if (!bookingCode.trim() || !email.trim()) {
            setError('Vui lòng nhập đầy đủ Mã đặt phòng và Email.');
            return;
        }

        try {
            setLoading(true);
            const params = new URLSearchParams({
                code: bookingCode.trim(),
                email: email.trim()
            });

            const response = await fetchClient(`/public/bookings/lookup?${params.toString()}`, {
                method: 'GET'
            });

            if (!response.ok) {
                if (response.status === 404 || response.status === 403) {
                    throw new Error('Không tìm thấy đơn đặt phòng. Vui lòng kiểm tra lại Mã đơn hoặc Email!');
                }
                throw new Error('Đã có lỗi xảy ra từ hệ thống.');
            }

            const data = await response.json();
            setResult(data);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Hàm hỗ trợ render Badge Trạng thái Đơn
    const renderStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string, color: string }> = {
            'PENDING': { label: 'Chờ xử lý', color: 'bg-amber-100 text-amber-700 border-amber-200' },
            'CONFIRMED': { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700 border-blue-200' },
            'CHECKED_IN': { label: 'Đang lưu trú', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
            'CHECKED_OUT': { label: 'Đã trả phòng', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
            'CANCELLED': { label: 'Đã hủy', color: 'bg-red-100 text-red-700 border-red-200' },
        };
        const config = statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-700 border-gray-200' };
        return <span className={`px-3 py-1 rounded-full text-xs font-bold border ${config.color}`}>{config.label}</span>;
    };

    // Hàm hỗ trợ render Badge Thanh toán
    const renderPaymentBadge = (paymentStatus: string) => {
        if (paymentStatus === 'PAID') return <span className="text-emerald-600 font-bold text-sm flex items-center gap-1">✅ Đã thanh toán</span>;
        if (paymentStatus === 'PARTIAL') return <span className="text-amber-600 font-bold text-sm flex items-center gap-1">⏳ Đã đặt cọc</span>;
        return <span className="text-red-600 font-bold text-sm flex items-center gap-1">⚠️ Chưa thanh toán</span>;
    };

    return (
        <div className="min-h-[80vh] bg-slate-50 flex flex-col items-center py-12 px-4">
            
            <div className="text-center mb-10">
                <h1 className="text-3xl font-black text-slate-800 mb-3">Tra cứu Đơn đặt phòng</h1>
                <p className="text-slate-500 text-sm">Kiểm tra thông tin chuyến đi và tình trạng thanh toán của bạn</p>
            </div>

            <div className="w-full max-w-xl space-y-6">
                
                {/* FORM TÌM KIẾM */}
                <form onSubmit={handleLookup} className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200">
                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Mã đặt phòng *</label>
                            <input 
                                type="text" 
                                placeholder="VD: BK260710-C4DE4" 
                                value={bookingCode}
                                onChange={(e) => setBookingCode(e.target.value)}
                                className="w-full p-3 border-2 border-slate-200 rounded-xl outline-none focus:border-blue-500 font-semibold text-slate-800 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Email đặt phòng *</label>
                            <input 
                                type="email" 
                                placeholder="VD: duy.nguyen@email.com" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full p-3 border-2 border-slate-200 rounded-xl outline-none focus:border-blue-500 font-semibold text-slate-800 transition"
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition flex justify-center items-center gap-2"
                    >
                        {loading ? 'Đang tìm kiếm...' : '🔍 KIỂM TRA ĐƠN'}
                    </button>

                    {error && (
                        <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm font-medium rounded-lg border border-red-100 text-center">
                            {error}
                        </div>
                    )}
                </form>

                {/* KẾT QUẢ TRA CỨU */}
                {result && (
                    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-blue-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        
                        <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-5 mb-5 gap-4">
                            <div>
                                <p className="text-xs text-slate-400 font-bold uppercase mb-1">Mã chuyến đi</p>
                                <h3 className="text-xl font-black text-blue-900">{result.bookingCode}</h3>
                            </div>
                            {renderStatusBadge(result.status)}
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                                <div>
                                    <span className="block text-xs text-slate-500 mb-1">Khách hàng</span>
                                    <span className="font-bold text-slate-800">{result.guestFullName}</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xs text-slate-500 mb-1">Trạng thái thanh toán</span>
                                    <div className="flex justify-end">{renderPaymentBadge(result.paymentStatus)}</div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center px-2">
                                <div>
                                    <span className="block text-xs text-slate-400 mb-1">Nhận phòng</span>
                                    <span className="font-bold text-slate-700">{result.checkInDate}</span>
                                </div>
                                <div className="text-slate-300 font-black text-xl">➔</div>
                                <div className="text-right">
                                    <span className="block text-xs text-slate-400 mb-1">Trả phòng</span>
                                    <span className="font-bold text-slate-700">{result.checkOutDate}</span>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 px-2">
                                <span className="block text-xs text-slate-400 mb-2">Hạng phòng đã đặt</span>
                                <ul className="space-y-1">
                                    {result.bookedRoomTypes.map((roomName, idx) => (
                                        <li key={idx} className="font-medium text-slate-700 flex items-center gap-2">
                                            <span className="text-blue-500 text-[10px]">■</span> {roomName}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="border-t border-dashed border-slate-200 pt-5 mt-5 flex justify-between items-end px-2">
                                <span className="text-sm font-bold text-slate-500">Tổng chi phí</span>
                                <span className="text-2xl font-black text-amber-600">
                                    {result.totalAmount.toLocaleString('vi-VN')} đ
                                </span>
                            </div>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}