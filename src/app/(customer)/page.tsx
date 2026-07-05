import React from 'react';
import FeaturedRooms from '@/features/public-catalog/components/FeaturedRooms';
import HomeSearchSection from '@/features/search-rooms/components/HomeSearchSection';

export default function HomePage() {
  return (
    <>
      {/* BANNER CHÀO MỪNG */}
      <div className="bg-gradient-to-r from-slate-800 to-indigo-900 text-white py-24 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
            Đặt Phòng Khách Sạn <span className="text-yellow-400">Dễ Dàng & Giá Tốt</span>
          </h1>
          <p className="text-base md:text-lg text-gray-300 font-light max-w-xl mx-auto">
            Hệ thống lọc thời gian thực chuẩn xác — Xác nhận nhanh chóng — Cam kết an toàn bảo mật.
          </p>
        </div>
      </div>

      {/* KHỐI NGHIỆP VỤ TÌM KIẾM PHÒNG */}
      <div className="relative z-10 -mt-10">
        <HomeSearchSection />
      </div>

      {/* 2. CHÈN DANH SÁCH PHÒNG NỔI BẬT VÀO DƯỚI THANH TÌM KIẾM */}
      <div className="bg-gray-50 min-h-screen -mt-6 pt-16">
          <FeaturedRooms />
      </div>
    </>
  );
}