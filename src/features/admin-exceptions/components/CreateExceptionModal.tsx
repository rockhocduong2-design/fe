'use client';

import React, { useState, useEffect } from 'react';
import { exceptionApi } from '../services/exception.api';
import { CreateExceptionRequest, SimpleRoomOption, SimpleAmenityOption, ExceptionStatus } from '../types/exception.types';

interface CreateExceptionModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateExceptionModal({ onClose, onSuccess }: CreateExceptionModalProps) {
  const [rooms, setRooms] = useState<SimpleRoomOption[]>([]);
  const [amenities, setAmenities] = useState<SimpleAmenityOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateExceptionRequest>({
    roomId: 0,
    amenityId: 0,
    status: 'BROKEN',
    note: '',
  });

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [roomData, amenityData] = await Promise.all([
          exceptionApi.getRoomsForDropdown(),
          exceptionApi.getAmenitiesForDropdown(),
        ]);
        setRooms(roomData);
        setAmenities(amenityData);

        // Chọn mặc định option đầu tiên
        if (roomData.length > 0 && amenityData.length > 0) {
          setFormData((prev) => ({
            ...prev,
            roomId: roomData[0].id,
            amenityId: amenityData[0].id,
          }));
        }
      } catch (error) {
        console.error('Lỗi tải dữ liệu dropdown:', error);
      } finally {
        setLoadingOptions(false);
      }
    };
    fetchOptions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.roomId || !formData.amenityId) {
      return alert('⚠️ Vui lòng chọn đầy đủ Phòng và Tiện nghi!');
    }
    if (!formData.note.trim()) {
      return alert('⚠️ Vui lòng nhập ghi chú chi tiết sự cố!');
    }

    try {
      setSubmitting(true);
      await exceptionApi.createException(formData);
      alert('🎉 Đã tạo báo cáo sự cố thành công!');
      onSuccess();
    } catch (error: any) {
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans text-slate-800">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-xs animate-in zoom-in-95 duration-150">
        
        {/* HEADER */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-black text-slate-800 uppercase tracking-wide">⚠️ Báo Cáo Sự Cố Tài Sản</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-sm">✕</button>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-4">
          {loadingOptions ? (
            <div className="py-8 text-center text-slate-400">Đang tải danh sách phòng và tiện nghi...</div>
          ) : (
            <>
              {/* Chọn Phòng */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phòng xảy ra sự cố *</label>
                <select
                  value={formData.roomId}
                  onChange={(e) => setFormData({ ...formData, roomId: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-800 bg-white outline-none focus:border-blue-600"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.roomNumber}</option>
                  ))}
                </select>
              </div>

              {/* Chọn Tiện nghi */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Thiết bị / Tài sản gặp vấn đề *</label>
                <select
                  value={formData.amenityId}
                  onChange={(e) => setFormData({ ...formData, amenityId: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-800 bg-white outline-none focus:border-blue-600"
                >
                  {amenities.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              {/* Tình trạng (BROKEN / MISSING) */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tình trạng *</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer font-bold transition ${
                    formData.status === 'BROKEN' ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-2xs' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}>
                    <input
                      type="radio"
                      name="status"
                      checked={formData.status === 'BROKEN'}
                      onChange={() => setFormData({ ...formData, status: 'BROKEN' })}
                      className="hidden"
                    />
                    <span>🛠️ Hỏng hóc / Lỗi</span>
                  </label>

                  <label className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer font-bold transition ${
                    formData.status === 'MISSING' ? 'bg-amber-50 border-amber-400 text-amber-800 shadow-2xs' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}>
                    <input
                      type="radio"
                      name="status"
                      checked={formData.status === 'MISSING'}
                      onChange={() => setFormData({ ...formData, status: 'MISSING' })}
                      className="hidden"
                    />
                    <span>❓ Thất lạc / Mất</span>
                  </label>
                </div>
              </div>

              {/* Ghi chú */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mô tả chi tiết sự cố *</label>
                <textarea
                  rows={3}
                  placeholder="VD: Smart TV 55 inch bị sọc màn hình, khách phàn nàn..."
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-600 font-medium text-slate-800"
                ></textarea>
              </div>
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-100">
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting || loadingOptions}
            className="px-5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-2xs disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Đang gửi...' : 'Gửi Báo Cáo'}
          </button>
        </div>

      </form>
    </div>
  );
}