'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { getRoomTypeBySlug } from '../services/publicRoomType.api';
import { PublicRoomTypeDetail } from '../types';

// Hàm hỗ trợ: Biến iconUrl (string) thành Icon (Emoji tạm thời, bạn có thể thay bằng thư viện Lucide/FontAwesome sau)
const renderAmenityIcon = (iconCode: string) => {
    switch (iconCode.toLowerCase()) {
        case 'wifi': return '📶';
        case 'tv': return '📺';
        case 'bath': return '🛁';
        case 'aircon': return '❄️';
        case 'minibar': return '🍷';
        default: return '✨';
    }
};

export default function RoomDetailContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    
    const slug = params.slug as string;
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const adults = searchParams.get('adults');
    const children = searchParams.get('children') || '0';
    
    const hasDates = Boolean(checkIn && checkOut);

    const [room, setRoom] = useState<PublicRoomTypeDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // State cho Form Mini Kịch bản 1
    const [localCheckIn, setLocalCheckIn] = useState('');
    const [localCheckOut, setLocalCheckOut] = useState('');
    const [localAdults, setLocalAdults] = useState(2);
    const [localChildren, setLocalChildren] = useState(0);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const data = await getRoomTypeBySlug(slug);
                setRoom(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        if (slug) fetchDetail();
    }, [slug]);

    // HÀM TÍNH TOÁN: Tự động tính số đêm và tổng tiền nếu đã có ngày tháng trên URL
    let totalNights = 0;
    let totalPrice = 0;
    if (hasDates && room) {
        const inDate = new Date(checkIn!);
        const outDate = new Date(checkOut!);
        const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
        totalNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        totalPrice = totalNights * room.basePrice;
    }

    const handleCheckAvailability = () => {
        if (!localCheckIn || !localCheckOut) {
            alert('Vui lòng chọn đầy đủ ngày nhận và trả phòng!');
            return;
        }
        const params = new URLSearchParams({
            checkIn: localCheckIn,
            checkOut: localCheckOut,
            adults: localAdults.toString(),
            children: localChildren.toString()
        });
        router.push(`/room-types/${slug}?${params.toString()}`);
    };

    if (loading) return <div className="py-20 text-center font-medium text-gray-500">Đang tải thông tin phòng...</div>;
    if (error) return <div className="py-20 text-center text-red-600 font-bold">⚠️ {error}</div>;
    if (!room) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* TIÊU ĐỀ & THÔNG SỐ CƠ BẢN */}
            <div className="mb-8">
                <button onClick={() => router.back()} className="text-sm text-blue-600 hover:underline mb-3 block font-medium">
                    &larr; Quay lại danh sách
                </button>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800">{room.name}</h1>
                <div className="flex flex-wrap gap-4 text-gray-600 mt-3 text-sm font-medium">
                    <span className="bg-gray-100 px-3 py-1 rounded-full">📐 {room.sizeSqm} m²</span>
                    <span className="bg-gray-100 px-3 py-1 rounded-full">👥 Tối đa {room.maxAdults} Lớn, {room.maxChildren} Trẻ em</span>
                    <span className="bg-gray-100 px-3 py-1 rounded-full">🛏️ {room.bedDescription}</span>
                </div>
            </div>

            {/* GALLERY ẢNH (Lưới ảnh phong cách Airbnb) */}
            <div className="mb-10 rounded-2xl overflow-hidden h-[300px] md:h-[450px] flex gap-2">
                {room.images && room.images.length > 0 ? (
                    <>
                        {/* Ảnh chính (Bên trái, chiếm 50% đến 100% tùy số lượng ảnh) */}
                        <div className={`relative h-full ${room.images.length > 1 ? 'w-1/2 md:w-2/3' : 'w-full'}`}>
                            <img src={room.images[0].imageUrl} alt="Ảnh chính" className="w-full h-full object-cover hover:opacity-95 transition cursor-pointer" />
                        </div>
                        
                        {/* Ảnh phụ (Bên phải, xếp chồng dọc) */}
                        {room.images.length > 1 && (
                            <div className="w-1/2 md:w-1/3 flex flex-col gap-2 h-full">
                                <img src={room.images[1].imageUrl} alt="Ảnh phụ 1" className="w-full h-1/2 object-cover hover:opacity-95 transition cursor-pointer" />
                                {room.images.length > 2 ? (
                                     <img src={room.images[2].imageUrl} alt="Ảnh phụ 2" className="w-full h-1/2 object-cover hover:opacity-95 transition cursor-pointer" />
                                ) : (
                                     <div className="w-full h-1/2 bg-gray-100"></div> // Khung trống nếu chỉ có 2 ảnh
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">Chưa có hình ảnh</div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* CỘT TRÁI (Chiếm 2/3) */}
                <div className="lg:col-span-2 space-y-10">
                    <section>
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Tổng quan</h2>
                        <p className="text-gray-600 leading-relaxed text-lg">{room.description}</p>
                    </section>

                    <section className="border-t border-gray-200 pt-8">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Tiện nghi phòng</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 text-gray-700">
                            {/* Nâng cấp: Render Icon linh hoạt dựa theo JSON */}
                            {room.amenities && room.amenities.map(am => (
                                <div key={am.id} className="flex items-center gap-3 text-base">
                                    <span className="text-2xl">{renderAmenityIcon(am.iconUrl)}</span> 
                                    <span className="font-medium">{am.name}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* CỘT PHẢI (Chiếm 1/3) */}
                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-200 rounded-3xl shadow-xl p-7 sticky top-24">
                        {hasDates ? (
                            // KỊCH BẢN 2: Khách đã chọn ngày -> Hiển thị Báo giá chi tiết
                            <>
                                <div className="border-b border-gray-100 pb-5 mb-5">
                                    <h3 className="font-bold text-xl text-slate-800 mb-2">Chi tiết chuyến đi</h3>
                                    <p className="text-gray-600 font-medium">{checkIn} &rarr; {checkOut}</p>
                                    <p className="text-gray-500 text-sm mt-1">{adults} Người lớn, {children} Trẻ em</p>
                                </div>
                                <div className="mb-6 space-y-2">
                                    <div className="flex justify-between text-gray-600">
                                        <span>{room.basePrice.toLocaleString('vi-VN')}đ x {totalNights} đêm</span>
                                        <span>{totalPrice.toLocaleString('vi-VN')}đ</span>
                                    </div>
                                    <div className="flex justify-between font-black text-2xl text-amber-600 border-t border-dashed border-gray-200 pt-4 mt-2">
                                        <span>Tổng cộng</span>
                                        <span>{totalPrice.toLocaleString('vi-VN')}đ</span>
                                    </div>
                                </div>
                                <button onClick={() => alert('Đang chuyển sang trang Thanh Toán...')} className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-xl shadow-lg transition text-lg">
                                    Tiếp tục đặt phòng
                                </button>
                                <button onClick={() => router.push(`/room-types/${slug}`)} className="w-full mt-4 bg-transparent text-gray-500 hover:text-gray-800 font-semibold py-2 transition text-sm underline">
                                    Xóa ngày và tìm lại
                                </button>
                            </>
                        ) : (
                            // KỊCH BẢN 1: Khách đang đi dạo -> Hiển thị Form chọn ngày mini
                            <>
                                <div className="mb-6 border-b border-gray-100 pb-5">
                                    <p className="text-sm text-gray-400 font-medium uppercase tracking-wider mb-1">Giá thấp nhất từ</p>
                                    <p className="text-3xl font-black text-slate-800">
                                        {room.basePrice.toLocaleString('vi-VN')}đ<span className="text-base font-normal text-gray-500 ml-1">/ đêm</span>
                                    </p>
                                </div>
                                
                                <div className="space-y-4 mb-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">NHẬN PHÒNG</label>
                                            <input type="date" value={localCheckIn} min={new Date().toISOString().split('T')[0]} onChange={(e) => setLocalCheckIn(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-slate-800 outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">TRẢ PHÒNG</label>
                                            <input type="date" value={localCheckOut} min={localCheckIn || new Date().toISOString().split('T')[0]} onChange={(e) => setLocalCheckOut(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-slate-800 outline-none" />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">NGƯỜI LỚN</label>
                                            <select value={localAdults} onChange={(e) => setLocalAdults(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-slate-800 outline-none bg-white">
                                                {/* Vòng lặp tạo mảng theo maxAdults */}
                                                {Array.from({ length: room.maxAdults }, (_, i) => i + 1).map(num => (
                                                    <option key={num} value={num}>{num} Người lớn</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">TRẺ EM</label>
                                            <select value={localChildren} onChange={(e) => setLocalChildren(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-slate-800 outline-none bg-white">
                                                {/* Vòng lặp tạo mảng theo maxChildren (Tính từ 0) */}
                                                {Array.from({ length: room.maxChildren + 1 }, (_, i) => i).map(num => (
                                                    <option key={num} value={num}>{num} Trẻ em</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <button onClick={handleCheckAvailability} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg transition text-lg">
                                    Kiểm tra giá
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}