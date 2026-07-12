'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { fetchClient } from '@/core/fetchClient';
import { getRoomTypeBySlug } from '@/features/public-catalog/services/publicRoomType.api';

export default function CheckoutPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // 1. LẤY THÔNG TIN TỪ URL
    const roomTypeId = searchParams.get('roomTypeId');
    const slug = searchParams.get('slug');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const quantity = Number(searchParams.get('quantity') || 1);

    // 2. STATE QUẢN LÝ DỮ LIỆU PHÒNG & FORM
    const [roomDetails, setRoomDetails] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        lastName: '',
        firstName: '',
        email: '',
        phone: '',
        note: '',
        paymentMethod: 'TRANSFER' // Mặc định là Chuyển khoản
    });

    // 3. FETCH LẠI THÔNG TIN HẠNG PHÒNG ĐỂ TÍNH TIỀN
    useEffect(() => {
        if (!roomTypeId || !checkIn || !checkOut || !slug) {
            setApiError('Dữ liệu đặt phòng không hợp lệ. Vui lòng quay lại trang trước!');
            setLoading(false);
            return;
        }

        const fetchRoom = async () => {
            try {
                // Tận dụng lại hàm getRoomTypeBySlug đã chạy rất ngon ở trang Detail
                const data = await getRoomTypeBySlug(slug);
                setRoomDetails(data);
            } catch (error) {
                console.error(error);
                setApiError('Không thể tải chi tiết phòng để thanh toán. Hệ thống đang gặp sự cố.');
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [roomTypeId, checkIn, checkOut, slug]);

    // 4. TÍNH TOÁN TÀI CHÍNH
    let totalNights = 0;
    let totalPrice = 0;
    if (roomDetails && checkIn && checkOut) {
        const inDate = new Date(checkIn);
        const outDate = new Date(checkOut);
        totalNights = Math.ceil(Math.abs(outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24));
        totalPrice = roomDetails.basePrice * totalNights * quantity;
    }

    // 5. XỬ LÝ SUBMIT TẠO ĐƠN
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Ráp chính xác cấu trúc JSON Backend yêu cầu
        const payload = {
            guestFirstName: formData.firstName,
            guestLastName: formData.lastName,
            guestEmail: formData.email,
            guestPhone: formData.phone,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            note: formData.note,
            paymentMethod: formData.paymentMethod,
            rooms: [
                {
                    roomTypeId: Number(roomTypeId),
                    quantity: quantity
                }
            ],
            guests: [],
            services: []
        };

        try {
            setSubmitting(true);
            const res = await fetchClient('/public/bookings', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Lỗi tạo đơn đặt phòng!');

            const createdBooking = await res.json();

            alert('🎉 Đặt phòng thành công!');

            if (createdBooking?.bookingCode) {
                router.push(`/booking-success?code=${createdBooking.bookingCode}&email=${formData.email}`);
            } else {
                router.push('/booking-success');
            }

        } catch (error: any) {
            alert(`❌ Lỗi: ${error.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    if (apiError) return (
        <div className="py-20 text-center">
            <p className="text-red-500 font-bold mb-4">⚠️ {apiError}</p>
            <button onClick={() => router.back()} className="text-blue-600 underline font-medium">&larr; Quay lại chọn phòng</button>
        </div>
    );

    if (loading) return <div className="py-20 text-center text-slate-500 font-bold">Đang tải thông tin thanh toán...</div>;

    return (
        <div className="bg-slate-50 min-h-screen pb-12 pt-8">
            <div className="max-w-6xl mx-auto px-4">
                <h1 className="text-3xl font-black text-slate-800 mb-8">Xác nhận & Thanh toán</h1>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* CỘT TRÁI: FORM ĐIỀN THÔNG TIN (Chiếm 2/3) */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Box 1: Thông tin liên hệ */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">1. Thông tin liên hệ</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Họ (Last Name) *</label>
                                    <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="VD: Nguyễn" className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Tên (First Name) *</label>
                                    <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="VD: Duy" className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại *</label>
                                    <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="0987654321" className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                                    <input required type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="duy.nguyen@email.com" className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                                </div>
                            </div>
                        </div>

                        {/* Box 2: Yêu cầu đặc biệt */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">2. Yêu cầu đặc biệt (Không bắt buộc)</h2>
                            <textarea
                                name="note"
                                value={formData.note}
                                onChange={handleInputChange}
                                rows={3}
                                placeholder="Ghi chú về thời gian đến dự kiến, yêu cầu phòng tầng cao, giường phụ..."
                                className="w-full p-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            ></textarea>
                        </div>

                        {/* Box 3: Phương thức thanh toán */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">3. Phương thức thanh toán</h2>
                            <div className="space-y-3">
                                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition ${formData.paymentMethod === 'TRANSFER' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                                    <input type="radio" name="paymentMethod" value="TRANSFER" checked={formData.paymentMethod === 'TRANSFER'} onChange={() => setFormData(prev => ({ ...prev, paymentMethod: 'TRANSFER' }))} className="w-5 h-5 accent-blue-600" />
                                    <div>
                                        <p className="font-bold text-slate-800">Chuyển khoản Ngân hàng (Mã QR)</p>
                                        <p className="text-xs text-slate-500">Thanh toán cọc hoặc toàn bộ qua ứng dụng Ngân hàng</p>
                                    </div>
                                </label>

                                <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition ${formData.paymentMethod === 'CASH' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                                    <input type="radio" name="paymentMethod" value="CASH" checked={formData.paymentMethod === 'CASH'} onChange={() => setFormData(prev => ({ ...prev, paymentMethod: 'CASH' }))} className="w-5 h-5 accent-blue-600" />
                                    <div>
                                        <p className="font-bold text-slate-800">Thanh toán tiền mặt tại quầy</p>
                                        <p className="text-xs text-slate-500">Giữ phòng trong 24h, thanh toán khi Check-in</p>
                                    </div>
                                </label>
                            </div>
                        </div>

                    </div>

                    {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG (Chiếm 1/3) */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 sticky top-24">
                            <h2 className="text-lg font-black text-slate-800 mb-4">Chi tiết chuyến đi</h2>

                            {/* Thông tin phòng */}
                            <div className="flex gap-4 mb-4 pb-4 border-b">
                                <img src={roomDetails?.thumbnailUrl || 'https://placehold.co/100'} alt="Room" className="w-20 h-20 object-cover rounded-xl" />
                                <div>
                                    <h3 className="font-bold text-slate-800 text-sm">{roomDetails?.name}</h3>
                                    <p className="text-xs text-slate-500 mt-1">{quantity} phòng</p>
                                </div>
                            </div>

                            {/* Ngày tháng */}
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl mb-4 text-sm font-medium text-slate-700">
                                <div className="text-center">
                                    <span className="block text-xs text-slate-400 mb-1">Nhận phòng</span>
                                    <span>{checkIn}</span>
                                </div>
                                <div className="text-slate-300">➔</div>
                                <div className="text-center">
                                    <span className="block text-xs text-slate-400 mb-1">Trả phòng</span>
                                    <span>{checkOut}</span>
                                </div>
                            </div>

                            {/* Tính tiền */}
                            <div className="space-y-3 mb-6 border-b pb-4">
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Giá 1 phòng / đêm</span>
                                    <span>{roomDetails?.basePrice.toLocaleString('vi-VN')} đ</span>
                                </div>
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Số đêm nghỉ</span>
                                    <span>{totalNights} đêm</span>
                                </div>
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Số lượng phòng</span>
                                    <span>x {quantity}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mb-6">
                                <span className="font-black text-lg text-slate-800">Tổng thanh toán:</span>
                                <span className="font-black text-2xl text-amber-600">{totalPrice.toLocaleString('vi-VN')} đ</span>
                            </div>

                            {/* Nút Submit */}
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition text-lg flex justify-center items-center"
                            >
                                {submitting ? 'Đang xử lý...' : 'XÁC NHẬN ĐẶT PHÒNG'}
                            </button>
                            <p className="text-[11px] text-slate-400 text-center mt-3">Bằng việc bấm Xác nhận, bạn đồng ý với Điều khoản và Chính sách của chúng tôi.</p>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
}