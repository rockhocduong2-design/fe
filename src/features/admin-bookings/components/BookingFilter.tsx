'use client';

import React, { useState } from 'react';

interface BookingFilterProps {
  onFilterChange: (keyword: string, status: string) => void;
  loading?: boolean;
}

export default function BookingFilter({ onFilterChange, loading }: BookingFilterProps) {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange(keyword, status);
  };

  const handleReset = () => {
    setKeyword('');
    setStatus('');
    onFilterChange('', '');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap gap-3 items-center justify-between">
      <div className="flex flex-wrap gap-3 flex-1">
        {/* Ô tìm kiếm từ khóa (Theo mã đơn, tên, sđt) */}
        <div className="min-w-[260px] flex-1">
          <input
            type="text"
            placeholder="Tìm theo Mã đơn, Tên, SĐT khách..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 font-medium"
          />
        </div>

        {/* Dropdown lọc trạng thái */}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            onFilterChange(keyword, e.target.value); // Lọc ngay khi chọn dropdown
          }}
          className="px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 font-semibold text-slate-700 cursor-pointer"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">🟡 Chờ nhận phòng (Pending)</option>
          <option value="checked_in">🔵 Đang ở (Checked-in)</option>
          <option value="checked_out">🟢 Đã trả phòng (Checked-out)</option>
          <option value="cancelled">🔴 Đã hủy (Cancelled)</option>
        </select>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 transition"
        >
          Lại từ đầu
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition disabled:opacity-50"
        >
          {loading ? 'Đang lọc...' : '🔍 Tìm kiếm'}
        </button>
      </div>
    </form>
  );
}