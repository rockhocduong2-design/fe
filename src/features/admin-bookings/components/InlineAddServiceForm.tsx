'use client';

import React, { useState, useEffect } from 'react';
import { bookingApi } from '../services/booking.api';
import { CatalogServiceDTO } from '../types/booking.types';

interface InlineAddServiceFormProps {
  bookingId: number;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function InlineAddServiceForm({ bookingId, onCancel, onSuccess }: InlineAddServiceFormProps) {
  const [services, setServices] = useState<CatalogServiceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);

  // Tải danh mục dịch vụ từ Backend khi mở form
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const data = await bookingApi.getCatalogServices();
        setServices(data);
        if (data.length > 0) {
          setSelectedServiceId(data[0].id); // Mặc định chọn dịch vụ đầu tiên
        }
      } catch (error) {
        alert('Lỗi tải danh mục dịch vụ từ máy chủ!');
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  // Tìm dịch vụ đang chọn để lấy giá tiền
  const currentService = services.find(s => s.id === Number(selectedServiceId));
  const tempTotal = (currentService?.price || 0) * (quantity || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceId || quantity <= 0) {
      return alert('⚠️ Vui lòng chọn dịch vụ và số lượng hợp lệ (lớn hơn 0)!');
    }

    try {
      setSubmitting(true);
      await bookingApi.addServiceToBooking(bookingId, {
        serviceId: Number(selectedServiceId),
        quantity: Number(quantity),
      });

      alert(`🎉 Đã thêm ${quantity} [${currentService?.name}] vào hóa đơn thành công!`);
      onSuccess(); // Tải lại chi tiết đơn
    } catch (error: any) {
      alert(`Lỗi khi thêm dịch vụ: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border">Đang tải danh mục dịch vụ...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border-2 border-purple-500 shadow-xl space-y-4 animate-in fade-in duration-200 my-4">
      <div className="flex justify-between items-center border-b pb-3 bg-purple-50/60 -m-5 p-4 rounded-t-2xl mb-2">
        <div>
          <h3 className="text-sm font-black text-purple-900">🛒 GỌI THÊM DỊCH VỤ / MINIBAR</h3>
          <p className="text-[11px] text-purple-700">Dịch vụ sẽ được cộng thẳng vào tổng hóa đơn thanh toán lúc Check-out</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-3 py-1 bg-white border border-slate-300 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-bold transition"
        >
          ✕ Hủy
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-2">
        {/* Dropdown chọn dịch vụ */}
        <div className="md:col-span-6">
          <label className="block text-xs font-bold text-slate-700 mb-1">Chọn dịch vụ <span className="text-red-500">*</span></label>
          <select
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(Number(e.target.value))}
            className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold bg-white text-slate-800 outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            required
          >
            {services.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.price.toLocaleString('vi-VN')} đ / {item.unit || 'Lần'})
              </option>
            ))}
          </select>
        </div>

        {/* Nhập số lượng */}
        <div className="md:col-span-3">
          <label className="block text-xs font-bold text-slate-700 mb-1">Số lượng <span className="text-red-500">*</span></label>
          <input
            type="number"
            min={1}
            max={100}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full p-2.5 text-center font-bold text-sm border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </div>

        {/* Hiển thị thành tiền tạm tính */}
        <div className="md:col-span-3 bg-purple-50 p-2.5 rounded-xl border border-purple-200 text-right">
          <span className="text-[10px] text-purple-600 block font-semibold uppercase">Thành tiền:</span>
          <strong className="text-base font-black text-purple-900">{tempTotal.toLocaleString('vi-VN')} đ</strong>
        </div>
      </div>

      {/* Nút bấm */}
      <div className="flex justify-end gap-2 pt-3 border-t">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
        >
          Hủy bỏ
        </button>
        <button
          type="submit" 
          disabled={submitting || services.length === 0}
          className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-lg shadow-purple-500/20 transition disabled:opacity-50 flex items-center gap-1.5"
        >
          {submitting ? 'Đang thêm...' : '➕ Thêm vào hóa đơn'}
        </button>
      </div>
    </form>
  );
}