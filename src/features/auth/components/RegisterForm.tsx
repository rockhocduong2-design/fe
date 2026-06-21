'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerApi } from '../services/auth.api';
import { RegisterRequest } from '../types';

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<RegisterRequest>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await registerApi(formData);
      alert('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
      router.push('/login'); // Đẩy qua trang đăng nhập luôn
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Tạo Tài Khoản Mới</h2>
        <p className="text-sm text-gray-500 mt-1">Trải nghiệm đặt phòng nhanh chóng và nhận nhiều ưu đãi</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Hàng Họ & Tên */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Họ</label>
            <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tên</label>
            <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange}  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
          <input required type="email" name="email" value={formData.email} onChange={handleChange}  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
        </div>

        {/* Số điện thoại */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Số điện thoại</label>
          <input required type="tel" name="phone" value={formData.phone} onChange={handleChange}  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
        </div>

        {/* Mật khẩu */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Mật khẩu</label>
          <input required type="password" name="password" minLength={6} value={formData.password} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
        </div>

        {error && (
          <div className="text-sm text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-200 text-center">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition duration-200 shadow-md flex justify-center items-center disabled:bg-blue-400">
          {loading ? 'Đang xử lý...' : 'ĐĂNG KÝ NGAY'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Đã có tài khoản? <Link href="/login" className="text-blue-600 font-bold hover:underline">Đăng nhập</Link>
      </div>
    </div>
  );
}