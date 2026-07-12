'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

// Component con xử lý logic đọc URL (Bọc trong Suspense chuẩn Next.js App Router)
function SuccessContent() {
    const searchParams = useSearchParams();
    const bookingCode = searchParams.get('code');
    const email = searchParams.get('email');

    return (
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-slate-100 max-w-xl w-full text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
            
            {/* ICON ANIME CHÚC MỪNG */}
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">
                🎉
            </div>

            {/* TIÊU ĐỀ */}
            <div className="space-y-2">
                <h1 className="text-2xl md:text-3xl font-black text-slate-800">
                    Đặt Phòng Thành Công!
                </h1>
                <p className="text-slate-500 text-sm">
                    Cảm ơn bạn đã lựa chọn <strong className="text-blue-600 font-bold">Khách Sạn NPT</strong>. Yêu cầu đặt phòng của bạn đã được tiếp nhận vào hệ thống.
                </p>
            </div>

            {/* BOX HIỂN THỊ MÃ ĐƠN HÀNG (Nếu có truyền qua URL) */}
            {bookingCode ? (
                <div className="bg-blue-50/80 border-2 border-dashed border-blue-300 p-5 rounded-2xl space-y-1">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
                        Mã tra cứu đơn hàng của bạn
                    </span>
                    <strong className="text-2xl md:text-3xl font-black text-blue-900 tracking-wider block">
                        {bookingCode}
                    </strong>
                    <p className="text-[11px] text-slate-500 italic pt-1">
                        * Vui lòng chụp màn hình hoặc lưu lại mã này để làm thủ tục Check-in tại quầy.
                    </p>
                </div>
            ) : (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-800 font-medium">
                    💡 Thông tin chi tiết đơn hàng và hướng dẫn thanh toán đã được gửi tới địa chỉ Email của bạn.
                </div>
            )}

            {/* HƯỚNG DẪN BƯỚC TIẾP THEO (NEXT STEPS) */}
            <div className="text-left bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs md:text-sm text-slate-600">
                <p className="font-bold text-slate-800 border-b pb-2 flex items-center gap-1.5">
                    <span>📌</span> Các bước tiếp theo cần lưu ý:
                </p>
                <ul className="space-y-2 list-disc list-inside">
                    <li>
                        <strong>Kiểm tra Email:</strong> Hệ thống đã gửi email xác nhận kèm hóa đơn chi tiết.
                    </li>
                    <li>
                        <strong>Thanh toán cọc:</strong> Nếu chọn chuyển khoản, vui lòng chuyển khoản theo hướng dẫn trong Email để giữ phòng.
                    </li>
                    <li>
                        <strong>Khi Check-in:</strong> Vui lòng mang theo <strong>CCCD/Passport</strong> và đọc Mã đặt phòng cho Lễ tân.
                    </li>
                </ul>
            </div>

            {/* CẶP NÚT ĐIỀU HƯỚNG */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
                {/* Nút 1: Dẫn thẳng sang trang Tra Cứu (Có truyền sẵn code và email luôn cho tiện) */}
                <Link 
                    href={bookingCode && email ? `/tra-cuu?code=${bookingCode}&email=${email}` : '/tra-cuu'}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 text-sm"
                >
                    <span>🔍</span> Tra cứu đơn vừa đặt
                </Link>

                {/* Nút 2: Về Trang Chủ */}
                <Link 
                    href="/"
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 px-6 rounded-xl transition flex items-center justify-center text-sm"
                >
                    Về Trang Chủ
                </Link>
            </div>

            {/* HỖ TRỢ */}
            <p className="text-[11px] text-slate-400 pt-2">
                Cần hỗ trợ gấp? Liên hệ Hotline: <strong className="text-slate-600 font-bold">1900 xxxx</strong> (24/7)
            </p>

        </div>
    );
}

// Export default bọc Suspense để tránh lỗi Build của Next.js khi xài useSearchParams
export default function BookingSuccessPage() {
    return (
        <div className="min-h-[85vh] bg-gradient-to-b from-slate-50 to-blue-50/30 flex items-center justify-center p-4">
            <Suspense fallback={<div className="font-bold text-slate-400">Đang tải trang thông báo...</div>}>
                <SuccessContent />
            </Suspense>
        </div>
    );
}