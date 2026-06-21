'use client';

import React, { useEffect, useState } from 'react';
import { RoomType } from '@/features/admin-catalog/types';
import { getAllRoomTypes } from '@/features/admin-catalog/services/roomType.api';
import RoomTypeFormModal from '@/features/admin-catalog/components/RoomTypeFormModal';

import ConfirmModal from '@/components/ui/ConfirmModal';

export default function AdminRoomTypesPage() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tự động gọi API khi Admin truy cập trang
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getAllRoomTypes();
      setRoomTypes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const [isModalOpen, setIsModalOpen] = useState(false);

  // State để đóng/mở Modal Xóa
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  // State lưu ID của loại phòng đang được chọn để xóa
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteConfirm = async () => {
    if (!selectedRoomTypeId) return;
    setIsDeleting(true);
    try {
      // Tạm thời gọi delay giả lập nếu bạn chưa viết API DELETE
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Chỗ này sau này bạn thay bằng: await deleteRoomType(selectedRoomTypeId);

      alert('Đã xóa loại phòng thành công!');
      setIsDeleteModalOpen(false);
      fetchData(); // Load lại bảng
    } catch (err: any) {
      alert(err.message || 'Lỗi khi xóa!');
    } finally {
      setIsDeleting(false);
    }
  };


  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">

      {/* HEADER BẢNG */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Quản Lý Loại Phòng</h2>
          <p className="text-sm text-gray-500 mt-1">Danh sách cấu hình hạng phòng và giá cả.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition shadow-md">
          + Thêm Loại Phòng Mới
        </button>
      </div>

      {/* XỬ LÝ TRẠNG THÁI LOADING / ERROR */}
      {loading && <div className="text-center py-10 text-gray-500">Đang tải dữ liệu...</div>}
      {error && <div className="text-center py-10 text-red-500 font-medium">⚠️ {error}</div>}

      {/* BẢNG DỮ LIỆU */}
      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 rounded-tl-lg">ID</th>
                <th className="p-4">Tên Hạng Phòng</th>
                <th className="p-4">Sức Chứa</th>
                <th className="p-4">Diện Tích</th>
                <th className="p-4">Giá Cơ Bản</th>
                <th className="p-4 text-center rounded-tr-lg">Hành Động</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-800">
              {roomTypes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">Chưa có dữ liệu loại phòng nào.</td>
                </tr>
              ) : (
                roomTypes.map((rt) => (
                  <tr key={rt.id} className="border-b border-gray-100 hover:bg-blue-50/30 transition">
                    <td className="p-4 font-semibold text-gray-500">#{rt.id}</td>
                    <td className="p-4 font-bold text-blue-600">{rt.name}</td>
                    <td className="p-4">{rt.maxAdults} Lớn, {rt.maxChildren} Trẻ em</td>
                    <td className="p-4">{rt.sizeSqm} m²</td>
                    <td className="p-4 font-bold text-emerald-600">
                      {rt.basePrice.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="p-4 text-center space-x-2">
                      <button className="bg-amber-100 text-amber-700 hover:bg-amber-200 px-3 py-1.5 rounded text-xs font-semibold transition">
                        Sửa
                      </button>
                      <button onClick={() => {
                        setSelectedRoomTypeId(rt.id);   // 1. Lưu lại ID thằng cần xóa
                        setIsDeleteModalOpen(true);     // 2. Mở popup lên
                      }}
                        className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded text-xs font-semibold transition">
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <RoomTypeFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          setIsModalOpen(false); // Đóng popup
          fetchData();           // Lệnh fetchData() đã có sẵn sẽ tự động gọi lại API để làm mới bảng
        }}
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Xác nhận xóa Loại Phòng"
        message="Hành động này sẽ đánh dấu loại phòng này ngừng hoạt động. Bạn có chắc chắn muốn tiếp tục không?"
        confirmText="Vâng, Xóa"
        cancelText="Thoát"
        variant="danger"
        isLoading={isDeleting}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}