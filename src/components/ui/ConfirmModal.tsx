'use client';

import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;           // Trạng thái bật/tắt
  title: string;             // Tiêu đề (Vd: "Xác nhận xóa")
  message: string;           // Nội dung (Vd: "Bạn có chắc chắn muốn xóa...")
  confirmText?: string;      // Chữ trên nút xác nhận (Mặc định: "Xác nhận")
  cancelText?: string;       // Chữ trên nút hủy (Mặc định: "Hủy")
  onConfirm: () => void;     // Hàm sẽ chạy khi bấm Xác nhận
  onCancel: () => void;      // Hàm sẽ chạy khi bấm Hủy/Đóng
  isLoading?: boolean;       // Trạng thái xoay xoay khi đang gọi API
  variant?: 'danger' | 'primary'; // Màu sắc: 'danger' (Đỏ - Xóa), 'primary' (Xanh - Lưu)
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  onConfirm,
  onCancel,
  isLoading = false,
  variant = 'danger'
}: ConfirmModalProps) {
  
  if (!isOpen) return null;

  // Cấu hình màu sắc động dựa trên biến variant
  const btnColor = variant === 'danger' 
    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' 
    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500';

  const iconColor = variant === 'danger'
    ? 'text-red-600 bg-red-100'
    : 'text-blue-600 bg-blue-100';

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            
            {/* Icon cảnh báo */}
            <div className={`flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full ${iconColor}`}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {/* Nội dung */}
            <div className="mt-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{message}</p>
            </div>
            
          </div>
        </div>

        {/* Khối nút bấm */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 transition disabled:opacity-50"
          >
            {cancelText}
          </button>
          
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 text-sm font-bold text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition flex items-center justify-center min-w-[100px] disabled:opacity-70 ${btnColor}`}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              confirmText
            )}
          </button>
        </div>

      </div>
    </div>
  );
}