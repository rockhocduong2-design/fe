'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminRoomTypeSummary } from '@/features/admin-catalog/types';
import { getAllRoomTypesForAdmin, deleteRoomTypeForAdmin } from '@/features/admin-catalog/services/roomType.api';
import Can from '@/components/ui/Can';
import { PERMISSIONS } from '@/types/permissions';

export default function AdminRoomTypesPage() {
  const [roomTypes, setRoomTypes] = useState<AdminRoomTypeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getAllRoomTypesForAdmin();
      setRoomTypes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = roomTypes.filter(room => {
    const term = searchTerm.toLowerCase();
    return (
      room.name.toLowerCase().includes(term) ||
      room.slug.toLowerCase().includes(term) ||
      room.code?.toLowerCase().includes(term)
    );
  });

  const loadData = async () => {
    try {
      const data = await getAllRoomTypesForAdmin();
      setRoomTypes(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRoomType = async (id: number, name: string) => {
    const isConfirm = window.confirm(`⚠️ CẢNH BÁO NGUY HIỂM: \n\nBạn có chắc chắn muốn xóa vĩnh viễn hạng phòng "${name}" không? \nHành động này không thể hoàn tác!`);

    if (!isConfirm) return;

    try {
      await deleteRoomTypeForAdmin(id);
      alert('✅ Đã xóa hạng phòng thành công!');
      loadData();
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    }
  };



  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh]">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản Lý Hạng Phòng (Room Types)</h2>
          <p className="text-sm text-gray-500 mt-1">Quản lý danh mục, giá gốc và hình ảnh đại diện của các hạng phòng.</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Tìm tên, mã phòng..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm transition"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>

          <Can perform={PERMISSIONS.ROOM_TYPE_CREATE}>
            <Link href="/portal/room-types/create">
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-sm transition shadow-md whitespace-nowrap cursor-pointer"
              >
                + Thêm Hạng Phòng
              </button>
            </Link>
          </Can>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500 font-medium">Đang tải danh sách hạng phòng...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-500 font-medium">⚠️ {error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200 font-bold">
                <th className="p-4 w-16 text-center">Ảnh</th>
                <th className="p-4 w-16 text-center">Mã</th>
                <th className="p-4">Hạng Phòng</th>
                <th className="p-4 text-center">Diện Tích</th>
                <th className="p-4 text-center">Sức Chứa</th>
                <th className="p-4">Giá Gốc (Base Price)</th>
                <th className="p-4 text-center">Trạng Thái</th>
                <th className="p-4 text-center">Hành Động</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-800">
              {filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">Không tìm thấy hạng phòng nào khớp với tìm kiếm.</td>
                </tr>
              ) : (
                filteredRooms.map((room) => (
                  <tr key={room.id} className="border-b border-gray-100 hover:bg-slate-50 transition">

                    <td className="p-4 text-center">
                      {room.thumbnail ? (
                        <img
                          src={room.thumbnail}
                          alt={room.name}
                          className="w-12 h-12 object-cover rounded-lg shadow-sm border border-gray-200 mx-auto"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-400 border border-dashed border-gray-300 text-xs mx-auto">
                          <span>🛏️</span>
                        </div>
                      )}
                    </td>

                    <td className="p-4 text-center font-mono">
                      <span className="bg-slate-100 text-slate-800 font-black text-xs px-2.5 py-1 rounded-md border border-slate-200 tracking-wider block text-center">
                        {room.code}
                      </span>
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-gray-900 text-base">{room.name}</p>
                      <p className="text-gray-400 text-xs font-mono mt-0.5">/{room.slug}</p>
                    </td>

                    <td className="p-4 text-center whitespace-nowrap font-medium text-slate-700">
                      <span className="bg-slate-50 px-2.5 py-1 rounded border border-slate-200 inline-block text-xs">
                        📏 {room.sizeSqm} m²
                      </span>
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="text-xs text-slate-700 font-medium inline-flex items-center gap-1.5 bg-blue-50/60 px-2.5 py-1 rounded border border-blue-100">
                        <span>👥 <b>{room.maxAdults}</b> Lớn</span>
                        {room.maxChildren > 0 && (
                          <>
                            <span className="text-blue-200">•</span>
                            <span><b>{room.maxChildren}</b> Nhỏ</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="p-4 font-black text-emerald-600 text-base whitespace-nowrap">
                      {room.basePrice?.toLocaleString('vi-VN')} đ
                    </td>

                    <td className="p-4 text-center">
                      {!room.status ? (
                        <span className="bg-gray-100 text-gray-500 text-[11px] px-2.5 py-1 rounded-full font-bold uppercase border">N/A</span>
                      ) : room.status.toLowerCase() === 'active' ? (
                        <span className="bg-green-50 text-green-700 border-green-200 text-[11px] px-2.5 py-1 rounded-full font-bold uppercase border">{room.status}</span>
                      ) : (
                        <span className="bg-red-50 text-red-700 border-red-200 text-[11px] px-2.5 py-1 rounded-full font-bold uppercase border">{room.status}</span>
                      )}
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <Can perform={PERMISSIONS.ROOM_TYPE_VIEW}>
                          <Link href={`/portal/room-types/${room.id}`}>
                            <button
                              title="Xem chi tiết hạng phòng"
                              className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-700 transition flex items-center justify-center border border-sky-200 cursor-pointer shadow-2xs"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          </Link>
                        </Can>

                        <Can perform={PERMISSIONS.ROOM_TYPE_UPDATE}>
                          <Link href={`/portal/room-types/${room.id}/edit`}>
                            <button
                              title="Chỉnh sửa thông tin"
                              className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 hover:text-amber-700 transition flex items-center justify-center border border-amber-200 cursor-pointer shadow-2xs"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                          </Link>
                        </Can>

                        <Can perform={PERMISSIONS.ROOM_TYPE_DELETE}>
                          <button
                            onClick={() => handleDeleteRoomType(room.id, room.name)}
                            title="Xóa hạng phòng"
                            className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 transition flex items-center justify-center border border-red-200 cursor-pointer shadow-2xs"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </Can>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}