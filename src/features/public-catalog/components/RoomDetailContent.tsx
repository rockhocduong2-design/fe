'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { getRoomTypeBySlug } from '../services/publicRoomType.api';
import { fetchRoomAvailability } from '@/features/search-rooms/services/search.api';
import { PublicRoomTypeDetail } from '../types';

// Hàm hỗ trợ render Icon
const renderAmenityIcon = (iconCode: string) => {
    switch (iconCode?.toLowerCase()) {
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
    
    // 1. Lấy dữ liệu từ URL (Do trang Search truyền sang)
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const adults = searchParams.get('adults');
    const children = searchParams.get('children') || '0';
    const hasDates = Boolean(checkIn && checkOut);

    // 2. State Tĩnh: Thông tin chung của hạng phòng
    const [room, setRoom] = useState<PublicRoomTypeDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 3. State Động: Kiểm tra phòng trống & Khách chọn số lượng
    const [availableCount, setAvailableCount] = useState<number>(0);
    const [isChecking, setIsChecking] = useState(false);
    const [quantity, setQuantity] = useState(1); // Mặc định khách đặt 1 phòng

    // 4. State Kịch bản 1: Form Mini cho khách đi dạo chưa chọn ngày
    const [localCheckIn, setLocalCheckIn] = useState('');
    const [localCheckOut, setLocalCheckOut] = useState('');
    const [localAdults, setLocalAdults] = useState(2);
    const [localChildren, setLocalChildren] = useState(0);

    // [EFFECT 1]: Tải thông tin chi tiết hạng phòng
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

    // [EFFECT 2]: Check số lượng phòng trống theo Realtime nếu URL có ngày
    useEffect(() => {
        const checkRealtimeAvailability = async () => {
            if (!hasDates) return;
            setIsChecking(true);
            try {
                const results = await fetchRoomAvailability({
                    checkIn: checkIn!,
                    checkOut: checkOut!,
                    adults: Number(adults),
                    children: Number(children)
                });
                
                // Tìm hạng phòng hiện tại trong list kết quả
                const currentRoomStatus = results.find(r => r.slug === slug);
                if (currentRoomStatus) {
                    setAvailableCount(currentRoomStatus.availableRoomsCount);
                } else {
                    setAvailableCount(0); // Hết phòng
                }
            } catch (error) {
                console.error("Lỗi khi check phòng trống:", error);
            } finally {
                setIsChecking(false);
            }
        };

        checkRealtimeAvailability();
    }, [hasDates, checkIn, checkOut, adults, children, slug]);


    // [TÍNH TOÁN TÀI CHÍNH]
    let totalNights = 0;
    let totalPrice = 0;
    if (hasDates && room) {
        const inDate = new Date(checkIn!);
        const outDate = new Date(checkOut!);
        const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
        totalNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        // Tổng tiền = Giá phòng * Số đêm * Số lượng phòng
        totalPrice = room.basePrice * totalNights * quantity; 
    }

    // [XỬ LÝ HÀNH ĐỘNG]
    const handleProceedToCheckout = () => {
        if (!room) return;
        const checkoutParams = new URLSearchParams({
            roomTypeId: room.id.toString(),
            slug: slug,
            checkIn: checkIn!,
            checkOut: checkOut!,
            adults: adults!,
            children: children!,
            quantity: quantity.toString(),
        });
        router.push(`/checkout?${checkoutParams.toString()}`);
    };

    const handleResetDates = () => {
        // Trở về form Mini
        router.push(`/room-types/${slug}`);
    };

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

            {/* GALLERY ẢNH */}
            <div className="mb-10 rounded-2xl overflow-hidden h-[300px] md:h-[450px] flex gap-2">
                {room.images && room.images.length > 0 ? (
                    <>
                        <div className={`relative h-full ${room.images.length > 1 ? 'w-1/2 md:w-2/3' : 'w-full'}`}>
                            <img src={room.images[0].imageUrl} alt="Ảnh chính" className="w-full h-full object-cover hover:opacity-95 transition cursor-pointer" />
                        </div>
                        {room.images.length > 1 && (
                            <div className="w-1/2 md:w-1/3 flex flex-col gap-2 h-full">
                                <img src={room.images[1].imageUrl} alt="Ảnh phụ 1" className="w-full h-1/2 object-cover hover:opacity-95 transition cursor-pointer" />
                                {room.images.length > 2 ? (
                                     <img src={room.images[2].imageUrl} alt="Ảnh phụ 2" className="w-full h-1/2 object-cover hover:opacity-95 transition cursor-pointer" />
                                ) : (
                                     <div className="w-full h-1/2 bg-gray-100"></div>
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">Chưa có hình ảnh</div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* CỘT TRÁI (Nội dung phòng) */}
                <div className="lg:col-span-2 space-y-10">
                    <section>
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Tổng quan</h2>
                        <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-line">{room.description}</p>
                    </section>

                    <section className="border-t border-gray-200 pt-8">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Tiện nghi phòng</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 text-gray-700">
                            {room.amenities && room.amenities.map(am => (
                                <div key={am.id} className="flex items-center gap-3 text-base">
                                    <span className="text-2xl">{renderAmenityIcon(am.iconUrl)}</span> 
                                    <span className="font-medium">{am.name}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* CỘT PHẢI (Sticky Booking Box) */}
                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-200 rounded-3xl shadow-xl p-7 sticky top-24">
                        {hasDates ? (
                            // LUỒNG 1: Đã có ngày tháng từ trang Search
                            <>
                                <div className="border-b border-gray-100 pb-5 mb-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-xl text-slate-800">Chi tiết chuyến đi</h3>
                                        <button onClick={handleResetDates} className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 transition">
                                            🔄 Làm mới
                                        </button>
                                    </div>
                                    <p className="text-gray-600 font-medium bg-gray-50 p-2 rounded-lg text-sm mb-2 text-center">
                                        {checkIn} &rarr; {checkOut}
                                    </p>
                                    <p className="text-gray-500 text-sm text-center">{adults} Người lớn, {children} Trẻ em</p>
                                </div>
                                
                                {isChecking ? (
                                    <div className="py-6 text-center text-sm text-gray-500 animate-pulse font-medium">Đang kiểm tra phòng trống...</div>
                                ) : availableCount > 0 ? (
                                    <div className="mb-6 space-y-5">
                                        {/* Box Chọn Số Lượng */}
                                        <div className="flex justify-between items-center bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                            <div>
                                                <span className="block text-sm font-bold text-slate-800">Số lượng phòng:</span>
                                                <span className="text-xs text-emerald-600 font-bold mt-1 block">Còn {availableCount} phòng trống</span>
                                            </div>
                                            <select 
                                                value={quantity} 
                                                onChange={(e) => setQuantity(Number(e.target.value))}
                                                className="border border-blue-200 rounded-lg p-2.5 text-sm font-bold bg-white text-blue-900 outline-none cursor-pointer hover:border-blue-400 transition"
                                            >
                                                {Array.from({ length: availableCount }, (_, i) => i + 1).map(num => (
                                                    <option key={num} value={num}>{num} phòng</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Tóm tắt chi phí */}
                                        <div className="flex justify-between text-gray-600 text-sm px-1">
                                            <span>{room.basePrice.toLocaleString('vi-VN')}đ x {totalNights} đêm x {quantity} phòng</span>
                                        </div>
                                        <div className="flex justify-between items-center font-black text-2xl text-amber-600 border-t border-dashed border-gray-200 pt-4 mt-2">
                                            <span className="text-lg text-slate-700">Tổng cộng</span>
                                            <span>{totalPrice.toLocaleString('vi-VN')}đ</span>
                                        </div>
                                        
                                        <button onClick={handleProceedToCheckout} className="w-full mt-4 bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-xl shadow-lg transition text-lg flex justify-center gap-2">
                                            Tiếp tục đặt phòng &rarr;
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 bg-red-50 border border-red-100 rounded-xl">
                                        <span className="text-3xl mb-2 block">😢</span>
                                        <p className="text-red-600 font-bold mb-1">Rất tiếc, đã hết chỗ!</p>
                                        <p className="text-xs text-red-500 mb-4 px-2">Hạng phòng này đã được đặt hết trong khoảng thời gian bạn chọn.</p>
                                        <button onClick={handleResetDates} className="text-sm font-bold text-slate-700 underline hover:text-blue-600">Chọn ngày khác</button>
                                    </div>
                                )}
                            </>
                        ) : (
                            // LUỒNG 2: Form nhập tay khi khách đi dạo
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
                                                {Array.from({ length: room.maxAdults }, (_, i) => i + 1).map(num => (
                                                    <option key={num} value={num}>{num} Người lớn</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">TRẺ EM</label>
                                            <select value={localChildren} onChange={(e) => setLocalChildren(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:border-slate-800 outline-none bg-white">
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