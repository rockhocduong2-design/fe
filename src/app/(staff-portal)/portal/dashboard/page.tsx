'use client';

import React, { useEffect, useState } from 'react';

export default function AdminDashboardPage() {
  const [adminName, setAdminName] = useState('Quản trị viên');

  useEffect(() => {
    // Đọc thông tin đối tượng user đã lưu lúc đăng nhập thành công để hiển thị lời chào mẫu
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        setAdminName(`${userObj.firstName} ${userObj.lastName}`);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* THANH THÔNG BÁO CHÀO MỪNG MÀU XANH */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-emerald-800 text-sm font-medium shadow-sm">
        👋 Xin chào, <span className="font-bold text-emerald-950">{adminName}</span>! Bạn đã đăng nhập hệ thống thành công.
      </div>

      {/* KHU VỰC CÁC KHỐI Ô CHỨC NĂNG CHÍNH (GRID LAYOUT) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Khối Quản lý Loại Phòng */}
        <div className="bg-blue-600 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <h3 className="text-lg font-bold">Quản Lý Loại Phòng</h3>
            <p className="text-xs text-blue-100 mt-2 font-light">
              Danh sách loại phòng. Thêm, sửa, xóa thông tin cấu hình giá hạng phòng.
            </p>
          </div>
          <button className="bg-white text-blue-700 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-blue-50 mt-4">
            Quản lý Loại Phòng
          </button>
        </div>

        {/* 2. Khối Quản lý Phòng Cụ Thể */}
        <div className="bg-sky-500 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <h3 className="text-lg font-bold">Quản Lý Phòng Cụ Thể</h3>
            <p className="text-xs text-sky-500-100 mt-2 font-light">
              Danh sách phòng vật lý. Định biên số phòng, gán tầng và theo dõi dọn dẹp.
            </p>
          </div>
          <button className="bg-white text-sky-600 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-sky-50 mt-4">
            Quản lý Phòng Cụ Thể
          </button>
        </div>

        {/* 3. Khối Đơn Đặt Phòng */}
        <div className="bg-emerald-600 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <h3 className="text-lg font-bold">Đơn Đặt Phòng</h3>
            <p className="text-xs text-emerald-100 mt-2 font-light">
              Duyệt đơn hàng trực tuyến. Xem lịch trình lưu trú và cập nhật trạng thái đơn.
            </p>
          </div>
          <button className="bg-white text-emerald-700 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-emerald-50 mt-4">
            Truy cập đơn hàng
          </button>
        </div>

        {/* 4. Khối Quản lý Khách Hàng */}
        <div className="bg-gray-600 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <h3 className="text-lg font-bold">Khách Hàng</h3>
            <p className="text-xs text-gray-100 mt-2 font-light">
              Quản lý danh sách tài khoản khách hàng, lịch sử lưu trú và bộ lọc tìm kiếm.
            </p>
          </div>
          <button className="bg-white text-gray-700 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-gray-50 mt-4">
            Truy cập danh sách
          </button>
        </div>

        {/* 5. Khối Quản lý Liên Hệ */}
        <div className="bg-amber-500 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <h3 className="text-lg font-bold">Liên Hệ</h3>
            <p className="text-xs text-amber-500-100 mt-2 font-light">
              Quản lý hòm thư phản hồi gửi từ Khách hàng. Đánh dấu trạng thái xử lý yêu cầu.
            </p>
          </div>
          <button className="bg-white text-amber-600 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-amber-50 mt-4">
            Quản lý Liên Hệ
          </button>
        </div>

        {/* 6. Khối Sơ đồ Timeline phòng */}
        <div className="bg-slate-800 text-white rounded-xl p-5 shadow-md flex flex-col justify-between h-44">
          <div>
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Lịch Biểu</h3>
              <span className="bg-blue-500 text-[10px] uppercase font-bold px-2 py-0.5 rounded">Real-time</span>
            </div>
            <p className="text-xs text-slate-300 mt-2 font-light">
              Timeline trực quan sơ đồ bận/trống của toàn bộ buồng phòng khách sạn theo tuần.
            </p>
          </div>
          <button className="bg-white text-slate-800 text-xs font-bold px-4 py-2 rounded-lg self-start transition hover:bg-slate-50 mt-4">
            Xem Timeline Phòng
          </button>
        </div>

      </div>
    </div>
  );
}