'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createRoomTypeForAdmin } from '@/features/admin-catalog/services/roomType.api';

export default function AdminRoomTypeCreatePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [basePrice, setBasePrice] = useState<number | ''>('');
  const [maxAdults, setMaxAdults] = useState(2);
  const [maxChildren, setMaxChildren] = useState(0);
  const [bedDescription, setBedDescription] = useState('');
  const [sizeSqm, setSizeSqm] = useState<number | ''>(25);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  // State xử lý riêng cho File Ảnh
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Tự động nhảy Slug khi gõ tên phòng
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/([^0-9a-z-\s])/g, '')
        .replace(/(\s+)/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
    );
  };

  // Bắt sự kiện chọn ảnh từ máy tính
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); // Tạo link ảo để hiện Preview lập tức
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (basePrice === '' || sizeSqm === '') {
      alert('Vui lòng nhập đầy đủ giá tiền và diện tích!');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = new FormData();
      payload.append('name', name);
      payload.append('slug', slug);
      payload.append('basePrice', basePrice.toString());
      payload.append('maxAdults', maxAdults.toString());
      payload.append('maxChildren', maxChildren.toString());
      payload.append('bedDescription', bedDescription);
      payload.append('sizeSqm', sizeSqm.toString());
      payload.append('description', description);
      payload.append('status', status);

      if (imageFile) {
        payload.append('image', imageFile);
      }

      const newRoom = await createRoomTypeForAdmin(payload);
      alert('🎉 Đã thêm hạng phòng mới thành công!');
      router.push(`/portal/room-types/${newRoom.id}`);
    } catch (err: any) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Cuộn lên đầu nếu có lỗi
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-8xl mx-auto space-y-6 pb-12 px-2 sm:px-4">

      {/* 1. HEADER - Cố định Nút Lưu lên góc phải trên cùng */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/portal/room-types"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-10 h-10 rounded-lg flex items-center justify-center font-bold transition shrink-0"
            title="Quay lại danh sách"
          >
            ←
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-600 text-white font-black text-xs px-2.5 py-1 rounded shadow-2xs uppercase">
                Khởi Tạo
              </span>
              <h1 className="text-2xl font-bold text-gray-900">Thêm Hạng Phòng Mới</h1>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-8 py-2.5 rounded-lg text-sm font-bold transition shadow-md cursor-pointer w-full sm:w-auto"
        >
          {saving ? 'Đang tải lên...' : '✨ Tạo Phòng Này'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm font-bold shadow-xs">
          ⚠️ {error}
        </div>
      )}

      {/* 2. GRID 4 CỘT CHUẨN */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* CỘT TRÁI (3 PHẦN): Chứa các thông tin cấu hình chính */}
        <div className="lg:col-span-3 space-y-6">

          {/* KHỐI 1: UPLOAD ẢNH ĐẠI DIỆN */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-bold border-b border-gray-100 pb-3 text-gray-800">🖼️ Ảnh Đại Diện (Bìa)</h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-40 h-32 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden relative shrink-0 shadow-inner">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-gray-400 p-2">
                    <span className="text-2xl block mb-1">📸</span>
                    <span className="text-[10px] block leading-tight font-bold">Chưa có ảnh</span>
                  </div>
                )}
              </div>

              <div className="space-y-2 w-full">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition cursor-pointer bg-gray-50 rounded-lg border border-gray-100"
                />
                <p className="text-[11px] text-gray-400 font-medium">
                  * Định dạng hỗ trợ: JPG, PNG, WEBP. Tối đa 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* KHỐI 2: THÔNG SỐ KỸ THUẬT */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-bold border-b border-gray-100 pb-3 text-gray-800">⚙️ Thông Số Kỹ Thuật</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Tên Hạng Phòng *</label>
                <input
                  type="text" required placeholder="VD: Phòng Suite View Biển"
                  value={name} onChange={handleNameChange}
                  className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Đường dẫn SEO (Slug) *</label>
                <input
                  type="text" required value={slug} onChange={e => setSlug(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono bg-gray-50 text-gray-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Diện Tích (m²) *</label>
                <input
                  type="number" required min={1} value={sizeSqm}
                  onChange={e => setSizeSqm(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Người Lớn tối đa *</label>
                <input
                  type="number" required min={1} max={10} value={maxAdults}
                  onChange={e => setMaxAdults(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Trẻ Em tối đa *</label>
                <input
                  type="number" required min={0} max={10} value={maxChildren}
                  onChange={e => setMaxChildren(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold"
                />
              </div>
            </div>
          </div>

          {/* KHỐI 3: MÔ TẢ */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-bold border-b border-gray-100 pb-3 text-gray-800">📝 Nội Dung & Mô Tả</h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Mô tả Giường Ngủ *</label>
              <input
                type="text" required placeholder="VD: 1 Giường King hoặc 2 Giường Đơn"
                value={bedDescription} onChange={e => setBedDescription(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
              />
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Bài viết giới thiệu chi tiết</label>
              <textarea
                rows={5} placeholder="Nhập mô tả các điểm nổi bật của phòng..."
                value={description} onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (1 PHẦN): Khối Giá & Trạng thái Sticky */}
        <div className="lg:col-span-1 h-fit lg:sticky lg:top-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-5">
            <h3 className="font-bold border-b border-gray-100 pb-3 text-gray-800">💰 Giá & Trạng Thái</h3>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Giá Niêm Yết (VNĐ) *</label>
              <input
                type="number" required min={0} step={10000} placeholder="VD: 1500000"
                value={basePrice}
                onChange={e => setBasePrice(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-xl font-black text-emerald-600 bg-emerald-50/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Trạng Thái Khởi Tạo *</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold bg-white cursor-pointer"
              >
                <option value="ACTIVE">🟢 Mở Bán Ngay</option>
                <option value="INACTIVE">🔴 Tạm Khóa</option>
              </select>
            </div>
          </div>
        </div>

      </div>
    </form>
  );
}