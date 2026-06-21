'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = () => {
    // Xóa sạch token khi bấm đăng xuất
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    alert('Đã đăng xuất tài khoản quản trị!');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">

      {/* HEADER BẢO MẬT PHÍA TRÊN */}
      <header className="bg-slate-800 text-white h-14 px-6 flex items-center justify-between shadow-md shrink-0">
        <span className="font-bold text-sm tracking-wider uppercase">
          Admin Panel — Hệ thống Khách Sạn NPT
        </span>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded transition shadow"
        >
          Đăng Xuất
        </button>
      </header>

      {/* THÂN DƯỚI: SIDEBAR + VÙNG NỘI DUNG CHÍNH */}
      <div className="flex flex-1">

        {/* MENU ĐIỀU HƯỚNG BÊN TRÁI (SIDEBAR) */}
        <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col p-4 shrink-0 justify-between">
          <div className="space-y-6">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Tổng quan</p>
              <a href="/admin/dashboard" className="flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-3 py-2.5 rounded-lg">
                📊 Dashboard
              </a>
            </div>

            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Quản lý dữ liệu</p>
              <nav className="space-y-1">
                <a href="/admin/room-types" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">🔑 Loại Phòng</a>
                <a href="/admin/amenities" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">
                  ✨ Quản Lý Tiện Ích
                </a>
                <a href="/admin/dynamic-prices" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">
                  💸 Giá linh hoạt
                </a>
                <a href="/admin/rooms" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">🏢 Phòng Cụ Thể</a>
                <a href="/admin/customers" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">👥 Khách Hàng</a>
                <a href="/admin/users" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">
                  👥 Quản Lý Nhân Sự
                </a>
                <a href="#" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">📝 Đơn Đặt Phòng</a>
                <a href="/admin/services" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">
                  🛎️ Dịch Vụ Phụ Trợ
                </a>
                <a href="#" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition">💬 Liên Hệ / Phản Hồi</a>
              </nav>
            </div>
          </div>

          <div className="text-[11px] text-gray-400 text-center border-t border-gray-100 pt-3">
            Hệ thống quản trị v1.0
          </div>
        </aside>

        {/* VÙNG CHỨA NỘI DUNG MÀN HÌNH CHÍNH */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>

      </div>
    </div>
  );
}