'use client';

import React from 'react';
import Link from 'next/link';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* THANH ĐIỀU HƯỚNG CHUNG CỦA KHÁCH HÀNG */}
      <nav className="bg-slate-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo bấm về Trang chủ */}
          <Link href="/" className="text-xl font-bold tracking-wider text-blue-400 cursor-pointer">
            KHÁCH SẠN NPT
          </Link>
          
          {/* Menu điều hướng bên phải */}
          {/* Menu điều hướng bên phải */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-blue-400 transition text-gray-300">
              Trang Chủ
            </Link>
            <Link href="/room-types" className="hover:text-blue-400 transition text-gray-300">
              Phòng & Mức giá
            </Link>
            <Link href="/services" className="hover:text-blue-400 transition text-gray-300">
              Dịch Vụ
            </Link>
            <Link href="/lien-he" className="hover:text-blue-400 transition text-gray-300">
              Liên Hệ
            </Link>
            
            {/* Nút Tra Cứu Đơn (Làm nổi bật bằng màu cam/vàng) */}
            <Link href="/tra-cuu" className="flex items-center gap-1 text-amber-500 hover:text-amber-400 transition font-bold border-l border-slate-600 pl-6 ml-2">
               🔍 Tra Cứu Đơn
            </Link>
            
            {/* CẶP NÚT ĐĂNG NHẬP & ĐĂNG KÝ */}
            <div className="flex items-center gap-3 ml-2">
              <Link 
                href="/login" 
                className="border border-blue-400 hover:border-blue-500 text-blue-400 hover:text-blue-500 px-4 py-2 rounded-lg transition text-xs font-bold"
              >
                Đăng Nhập
              </Link>
              <Link 
                href="/register" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition text-xs font-bold shadow-md hover:shadow-lg"
              >
                Đăng Ký
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* NỘI DUNG CÁC TRANG CON TỰ ĐỘNG ĐỔ VÀO ĐÂY */}
      <div className="flex-grow flex flex-col">
        {children}
      </div>

      {/* CHÂN TRANG CHUNG CỦA KHÁCH HÀNG */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-400 mt-auto">
        <p>© 2026 Khách Sạn NPT — Luận văn Tốt nghiệp CNTT</p>
      </footer>
      
    </div>
  );
}