'use client';

import React, { useState, useEffect } from 'react';
import { createRoomType } from '../services/roomType.api';
import { RoomType } from '../types';

interface RoomTypeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void; // Báo cho trang cha load lại danh sách khi tạo xong
}

export default function RoomTypeFormModal({ isOpen, onClose, onSuccess }: RoomTypeFormModalProps) {
  // Khởi tạo các giá trị mặc định của Form
  const [formData, setFormData] = useState<Omit<RoomType, 'id'>>({
    name: '',
    slug: '',
    basePrice: 0,
    maxAdults: 2,
    maxChildren: 1,
    bedDescription: '',
    sizeSqm: 20,
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Hàm tự động tạo "slug" (Ví dụ: "Phòng VIP" -> "phong-vip")
  const generateSlug = (name: string) => {
    return name.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Bỏ dấu tiếng Việt
      .replace(/[^a-z0-9 ]/g, '') // Bỏ ký tự đặc biệt
      .trim().replace(/\s+/g, '-'); // Đổi khoảng trắng thành dấu gạch ngang
  };

  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setFormData({ ...formData, name: newName, slug: generateSlug(newName) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await createRoomType(formData);
      alert('Thêm loại phòng thành công!');
      onSuccess(); // Load lại danh sách ở bảng
      onClose();   // Đóng popup
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800">Thêm Loại Phòng Mới</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 font-bold text-xl">&times;</button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tên Hạng Phòng (*)</label>
              <input required type="text" value={formData.name} onChange={handleChangeName} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Vd: Phòng Tổng Thống" />
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Slug (Tự động)</label>
              <input readOnly type="text" value={formData.slug} className="w-full p-2.5 border rounded-lg bg-gray-100 text-gray-500 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Giá Cơ Bản (VNĐ) (*)</label>
              <input required type="number" min="0" value={formData.basePrice} onChange={(e) => setFormData({...formData, basePrice: Number(e.target.value)})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Diện Tích (m²) (*)</label>
              <input required type="number" min="1" value={formData.sizeSqm} onChange={(e) => setFormData({...formData, sizeSqm: Number(e.target.value)})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Số Người Lớn Tối Đa</label>
              <input required type="number" min="1" value={formData.maxAdults} onChange={(e) => setFormData({...formData, maxAdults: Number(e.target.value)})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Số Trẻ Em Tối Đa</label>
              <input required type="number" min="0" value={formData.maxChildren} onChange={(e) => setFormData({...formData, maxChildren: Number(e.target.value)})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Mô Tả Giường (*)</label>
              <input required type="text" value={formData.bedDescription} onChange={(e) => setFormData({...formData, bedDescription: e.target.value})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Vd: 2 Giường King Size" />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Mô Tả Chi Tiết Phòng</label>
              <textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nhập mô tả cho khách hàng đọc..." />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition">Hủy</button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition flex items-center disabled:bg-blue-400">
              {loading ? 'Đang lưu...' : 'Lưu Loại Phòng'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}