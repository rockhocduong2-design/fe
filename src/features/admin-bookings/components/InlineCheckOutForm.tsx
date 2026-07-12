'use client';

import React, { useState } from 'react';
import { bookingApi } from '../services/booking.api';
import { BookingDetailDTO } from '../types/booking.types';

interface InlineCheckOutFormProps {
  bookingDetail: any; // Sử dụng type chi tiết đơn của bạn
  onCancel: () => void;
  onSuccess: () => void;
}

export default function InlineCheckOutForm({ bookingDetail, onCancel, onSuccess }: InlineCheckOutFormProps) {
  const [submitting, setSubmitting] = useState(false);

  // State khớp 100% với CheckOutRequestDTO.java (paymentMethod, note)[cite: 5, 11]
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'VNPAY'>('CASH');
  const [note, setNote] = useState<string>('');

  // Tính toán số tiền thực tế Lễ tân cần thu thêm
  const totalAmount = bookingDetail.totalAmount || 0;
  const paidAmount = bookingDetail.paidAmount || 0;
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Xác nhận một lần nữa trước khi chốt hóa đơn
    const confirmMessage = remainingAmount > 0 
      ? `Xác nhận đã thu đủ số tiền ${remainingAmount.toLocaleString('vi-VN')} VNĐ từ khách?`
      : `Xác nhận làm thủ tục trả phòng cho đơn #${bookingDetail.bookingCode}?`;

    if (!window.confirm(confirmMessage)) return;

    try {
      setSubmitting(true);
      // Gọi API POST /api/v1/admin/bookings/{id}/check-out[cite: 2, 15]
      await bookingApi.checkOutBooking(bookingDetail.id, {
        paymentMethod: paymentMethod,
        note: note.trim() !== '' ? note : undefined
      });

      alert('🎉 Hoàn tất thủ tục Check-out! Khách đã trả phòng và chốt hóa đơn.');
      onSuccess();
    } catch (error: any) {
      alert(`Lỗi Check-out: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-emerald-500 shadow-xl space-y-6 animate-in fade-in duration-300">
      {/* Header Form */}
      <div className="flex justify-between items-center border-b pb-4 bg-emerald-50/60 -m-6 p-6 rounded-t-2xl">
        <div>
          <h2 className="text-lg font-black text-emerald-900">💳 KHU VỰC THANH TOÁN & CHỐT CHECK-OUT</h2>
          <p className="text-xs text-emerald-700 mt-0.5">Đối chiếu tổng hóa đơn, thu tiền phần còn lại và thu hồi khóa phòng</p>
        </div>
        <button 
          type="button" 
          onClick={onCancel}
          disabled={submitting}
          className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition"
        >
          ✕ Hủy thao tác
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* CỘT TRÁI: BẢNG CHI TIẾT CÔNG NỢ (INVOICE SUMMARY) */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between">
          <h3 className="font-bold text-sm text-slate-800 border-b pb-2 flex justify-between items-center">
            <span>🧾 Tổng kết hóa đơn lưu trú</span>
            <span className="text-xs font-semibold text-blue-600">#{bookingDetail.bookingCode}</span>
          </h3>

          <div className="space-y-2.5 text-sm font-medium">
            <div className="flex justify-between text-slate-600">
              <span>Tổng chi phí phòng & dịch vụ:</span>
              <span className="font-bold text-slate-800">{totalAmount.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex justify-between text-emerald-600">
              <span>Đã thanh toán / Đặt cọc trước:</span>
              <span className="font-bold">- {paidAmount.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center">
              <span className="font-black text-slate-800 uppercase text-xs">CẦN THU THÊM TỪ KHÁCH:</span>
              <span className="font-black text-lg text-red-600 bg-red-50 px-3 py-1 rounded-xl border border-red-100">
                {remainingAmount.toLocaleString('vi-VN')} đ
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 italic mt-2">
            * Lưu ý: Khi bấm chốt Check-out, trạng thái phòng thực tế sẽ tự động chuyển về Sẵn sàng dọn dẹp (Dirty).
          </p>
        </div>

        {/* CỘT PHẢI: CHỌN HÌNH THỨC THU TIỀN & GHI CHÚ */}
        <div className="space-y-5">
          {/* Chọn phương thức thanh toán */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              1. Phương thức thanh toán <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('CASH')}
                className={`py-3 px-3 rounded-xl font-bold text-xs border flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'CASH'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="text-lg">💵</span> Tiền mặt
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('TRANSFER')}
                className={`py-3 px-3 rounded-xl font-bold text-xs border flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'TRANSFER'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="text-lg">🏦</span> Chuyển khoản
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('VNPAY')}
                className={`py-3 px-3 rounded-xl font-bold text-xs border flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'VNPAY'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-sm ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="text-lg">📲</span> VNPay QR
              </button>
            </div>
          </div>

          {/* Ghi chú khi trả phòng */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              2. Ghi chú trả phòng (Tùy chọn)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Khách làm vỡ 1 ly thủy tinh, đã thu thêm tiền mặt..."
              className="w-full p-3 text-xs border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500 font-medium placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Footer Nút bấm */}
      <div className="border-t pt-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
        >
          Hủy bỏ
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-xl shadow-emerald-500/30 transition disabled:opacity-50 flex items-center gap-2"
        >
          {submitting ? 'Đang chốt hóa đơn...' : '💳 XÁC NHẬN THANH TOÁN & CHECK-OUT'}
        </button>
      </div>
    </form>
  );
}