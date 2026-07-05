'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  // Lấy thêm hasHydrated từ Zustand
  const { user, logout, hasHydrated } = useAuthStore();

  // BẢO MẬT: Chỉ chạy kiểm tra khi dữ liệu đã được nạp xong (hasHydrated = true)
  useEffect(() => {
    if (hasHydrated && !user) {
      router.push('/staff-login');
    }
  }, [hasHydrated, user, router]);

  // CHỐT CHẶN: Nếu chưa đồng bộ xong dữ liệu, hiển thị màn hình Loading
  if (!hasHydrated) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-medium">
        Đang đồng bộ dữ liệu...
      </div>
    );
  }

  // Nếu đã đồng bộ xong mà vẫn không có user, return null (đợi useEffect redirect)
  if (!user) return null;

  const handleLogout = () => {
    logout();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/staff-login');
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col font-sans overflow-hidden">
      {/* 1. HEADER */}
      <header className="bg-slate-900 text-white h-16 px-6 flex items-center justify-between shadow-md shrink-0 z-20">
        <div className="flex items-center gap-4">
          <span className="font-black text-lg tracking-wider text-blue-400">KHÁCH SẠN NPT</span>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition"
        >
          Đăng Xuất
        </button>
      </header>

      {/* 2. THÂN BÊN DƯỚI */}
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col p-4 shrink-0 shadow-sm">
          <nav className="space-y-1.5">
            {user.menus?.map((menu) => {
              const isActive = pathname.startsWith(menu.routePath);
              return (
                <Link
                  key={menu.slug}
                  href={menu.routePath}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {menu.name}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}