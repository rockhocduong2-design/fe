'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { exceptionApi } from '@/features/admin-exceptions/services/exception.api';
import { ExceptionResponseDTO } from '@/features/admin-exceptions/types/exception.types';
import CreateExceptionModal from '@/features/admin-exceptions/components/CreateExceptionModal';

export default function ExceptionManagementPage() {
  const [exceptions, setExceptions] = useState<ExceptionResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [unresolvedOnly, setUnresolvedOnly] = useState<boolean>(true);
  const [keyword, setKeyword] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  // 1. Tải danh sách sự cố từ Backend
  const loadExceptions = async () => {
    try {
      setLoading(true);
      const data = await exceptionApi.getExceptions(unresolvedOnly);
      setExceptions(data);
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExceptions();
  }, [unresolvedOnly]);

  // 2. Lọc nhanh tại Client theo từ khóa (Số phòng hoặc tên thiết bị)
  const filteredList = useMemo(() => {
    if (!keyword.trim()) return exceptions;
    const lower = keyword.toLowerCase();
    return exceptions.filter(
      (item) =>
        item.roomNumber.toLowerCase().includes(lower) ||
        item.amenityName.toLowerCase().includes(lower) ||
        item.note.toLowerCase().includes(lower)
    );
  }, [exceptions, keyword]);

  // 3. Đánh dấu đã giải quyết sự cố
  const handleResolve = async (id: number) => {
    if (!confirm('Bạn có chắc chắn sự cố này đã được khắc phục hoàn toàn?')) return;
    try {
      setResolvingId(id);
      await exceptionApi.resolveException(id);
      alert('🎉 Đã cập nhật trạng thái sự cố thành công!');
      loadExceptions(); // Tải lại danh sách
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setResolvingId(null);
    }
  };

  // Helper render Badge tình trạng
  const renderStatusBadge = (status: string) => {
    if (status === 'BROKEN') {
      return <span className="bg-rose-50 text-rose-700 border border-rose-200 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase">🛠️ Hỏng hóc</span>;
    }
    return <span className="bg-amber-50 text-amber-800 border border-amber-300 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase">❓ Thất lạc</span>;
  };

  // Helper format ngày giờ
  const formatDateTime = (isoString: string | null) => {
    if (!isoString) return '—';
    const date = new Date(isoString);
    return date.toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-4 font-sans text-slate-800">
      
      {/* HEADER COMPACT */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-2xs gap-4">
        <div>
          <h1 className="text-lg font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <span>🚨 Quản lý Sự cố & Thiết bị lỗi</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Theo dõi và xử lý các vấn đề hỏng hóc, mất mát tài sản trong phòng</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <span>+</span> Báo cáo sự cố mới
        </button>
      </div>

      {/* FILTER & STATS BAR */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap justify-between items-center gap-3">
        {/* Toggle Filter */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setUnresolvedOnly(true)}
            className={`px-4 py-1.5 rounded-md transition cursor-pointer flex items-center gap-1.5 ${
              unresolvedOnly ? 'bg-white text-rose-600 shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            <span>Chưa khắc phục ({unresolvedOnly ? exceptions.length : '...'})</span>
          </button>
          <button
            onClick={() => setUnresolvedOnly(false)}
            className={`px-4 py-1.5 rounded-md transition cursor-pointer ${
              !unresolvedOnly ? 'bg-white text-blue-600 shadow-2xs font-extrabold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>📋 Toàn bộ lịch sử</span>
          </button>
        </div>

        {/* Client Search Input */}
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Tìm theo Số phòng, tên thiết bị..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-600 bg-slate-50 font-medium"
          />
        </div>
      </div>

      {/* MATRIX TABLE DENSE */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium text-xs">Đang tải danh sách sự cố...</div>
        ) : filteredList.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-medium text-xs">Không có báo cáo sự cố nào khớp yêu cầu!</div>
        ) : (
          <div className="overflow-x-auto max-h-[68vh] custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-100/95 backdrop-blur border-b border-slate-200 text-slate-500 font-extrabold uppercase z-10 tracking-wider">
                <tr>
                  <th className="p-3 w-16">ID</th>
                  <th className="p-3 w-32">Phòng</th>
                  <th className="p-3 w-48">Thiết bị / Tiện nghi</th>
                  <th className="p-3 w-32">Tình trạng</th>
                  <th className="p-3 min-w-[200px]">Chi tiết phản ánh</th>
                  <th className="p-3 w-36">Thời gian báo</th>
                  <th className="p-3 w-36 text-center">Trạng thái</th>
                  <th className="p-3 w-32 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                {filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3 font-mono text-slate-400">#{item.id}</td>
                    <td className="p-3 font-extrabold text-slate-900">{item.roomNumber}</td>
                    <td className="p-3 font-bold text-blue-900">{item.amenityName}</td>
                    <td className="p-3">{renderStatusBadge(item.status)}</td>
                    <td className="p-3 font-medium text-slate-600 italic">"{item.note}"</td>
                    <td className="p-3 text-[11px] font-mono text-slate-500">{formatDateTime(item.reportedAt)}</td>
                    
                    {/* Trạng thái đã giải quyết / chưa */}
                    <td className="p-3 text-center">
                      {item.isResolved ? (
                        <div className="inline-flex flex-col items-center bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <span className="text-emerald-700 font-extrabold text-[10px]">✔ Đã xong</span>
                          <span className="text-[9px] text-emerald-600 font-mono">{formatDateTime(item.resolvedAt)}</span>
                        </div>
                      ) : (
                        <span className="bg-red-50 text-red-600 border border-red-200 font-extrabold px-2.5 py-1 rounded text-[10px] uppercase animate-pulse">
                          ⏳ Chờ xử lý
                        </span>
                      )}
                    </td>

                    {/* Nút hành động */}
                    <td className="p-3 text-right">
                      {!item.isResolved ? (
                        <button
                          onClick={() => handleResolve(item.id)}
                          disabled={resolvingId === item.id}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer disabled:opacity-50"
                        >
                          {resolvingId === item.id ? 'Đang lưu...' : '🛠️ Đã sửa xong'}
                        </button>
                      ) : (
                        <span className="text-slate-300 font-mono text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL TẠO BÁO CÁO */}
      {isCreateModalOpen && (
        <CreateExceptionModal
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setIsCreateModalOpen(false);
            loadExceptions();
          }}
        />
      )}

    </div>
  );
}