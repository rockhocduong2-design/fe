'use client';

import React, { useEffect, useRef, useState } from 'react';

interface SearchBarProps {
  onSearch: (searchData: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
  }) => void;

  defaultValues?: {
    checkIn?: string;
    checkOut?: string;
    adults?: number;
    children?: number;
  };

}

export default function SearchBar({ onSearch, defaultValues }: SearchBarProps) {
  const [checkIn, setCheckIn] = useState(defaultValues?.checkIn || '');
  const [checkOut, setCheckOut] = useState(defaultValues?.checkOut || '');
  const [adults, setAdults] = useState(defaultValues?.adults || 2);
  const [children, setChildren] = useState(defaultValues?.children || 0);

  const [isGuestMenuOpen, setIsGuestMenuOpen] = useState(false);
  const [error, setError] = useState('');

  // Ref để xử lý click ra ngoài (click outside) thì đóng popup
  const guestMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (guestMenuRef.current && !guestMenuRef.current.contains(event.target as Node)) {
        setIsGuestMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!checkIn || !checkOut) {
      setError('Vui lòng chọn đầy đủ ngày nhận và ngày trả phòng.');
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setError('Ngày trả phòng phải diễn ra sau ngày nhận phòng.');
      return;
    }
    // Đẩy dữ liệu ra ngoài cho hàm searchRooms trong hook useSearch xử lý
    onSearch({ checkIn, checkOut, adults, children });
  };

  return (
    <div className="w-full max-w-5xl mx-auto -mt-12 relative z-10 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 md:p-6 rounded-xl shadow-xl border border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        {/* 1. Ô Chọn ngày nhận phòng */}
        <div className="flex flex-col gap-1 border-r-0 md:border-r border-gray-200 md:pr-4">
          <label className="text-xs font-bold text-gray-800 uppercase tracking-wide">Nhận phòng</label>
          <input
            type="date"
            value={checkIn}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full py-2 border-b-2 border-transparent focus:border-blue-600 text-gray-900 bg-transparent outline-none transition cursor-pointer"
          />
        </div>

        {/* 2. Ô Chọn ngày trả phòng */}
        <div className="flex flex-col gap-1 border-r-0 md:border-r border-gray-200 md:pr-4">
          <label className="text-xs font-bold text-gray-800 uppercase tracking-wide">Trả phòng</label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || new Date().toISOString().split('T')[0]}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full py-2 border-b-2 border-transparent focus:border-blue-600 text-gray-900 bg-transparent outline-none transition cursor-pointer"
          />
        </div>

        {/* 3. Ô Chọn Số khách */}
        <div className="flex flex-col gap-1 relative" ref={guestMenuRef}>
          <label className="text-xs font-bold text-gray-800 uppercase tracking-wide">Khách</label>
          <div
            onClick={() => setIsGuestMenuOpen(!isGuestMenuOpen)}
            className="w-full py-2 border-b-2 border-transparent hover:border-gray-300 text-gray-900 bg-transparent outline-none cursor-pointer flex items-center justify-between"
          >
            <span className="truncate">
              {adults} Người lớn · {children} Trẻ em
            </span>
            <span className="text-gray-400 text-xs">▼</span>
          </div>

          {/* Popup chọn số lượng Khách */}
          {isGuestMenuOpen && (
            <div className="absolute top-[110%] left-0 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl p-6 z-50">

              {/* Cột Người lớn */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="font-bold text-gray-800">Người lớn</p>
                </div>
                <div className="flex items-center gap-4 border border-gray-300 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    disabled={adults <= 1}
                    className="w-8 h-8 flex items-center justify-center text-xl text-blue-600 hover:bg-blue-50 rounded disabled:text-gray-300 disabled:hover:bg-transparent transition"
                  >
                    −
                  </button>
                  <span className="w-4 text-center font-semibold">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults(adults + 1)}
                    className="w-8 h-8 flex items-center justify-center text-xl text-blue-600 hover:bg-blue-50 rounded transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Cột Trẻ em */}
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-gray-800">Trẻ em</p>
                  <p className="text-xs text-gray-500">Từ 0 - 12 tuổi</p>
                </div>
                <div className="flex items-center gap-4 border border-gray-300 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    disabled={children <= 0}
                    className="w-8 h-8 flex items-center justify-center text-xl text-blue-600 hover:bg-blue-50 rounded disabled:text-gray-300 disabled:hover:bg-transparent transition"
                  >
                    −
                  </button>
                  <span className="w-4 text-center font-semibold">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren(children + 1)}
                    className="w-8 h-8 flex items-center justify-center text-xl text-blue-600 hover:bg-blue-50 rounded transition"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* 4. Nút bấm Tìm kiếm */}
        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-3 rounded-lg transition duration-200 shadow-md hover:shadow-lg flex justify-center items-center"
          >
            Tìm phòng
          </button>
        </div>
      </form>

      {/* Thông báo lỗi */}
      {error && (
        <div className="max-w-5xl mx-auto mt-2 text-sm text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-200">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}