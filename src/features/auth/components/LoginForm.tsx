'use client';

import React from 'react';
import { useAuth } from '../hooks/useAuth';
import Link from 'next/link';

export default function LoginForm() {
  const { email, setEmail, password, setPassword, loading, error, handleLogin } = useAuth();

  return (
    <div className="w-full max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Chào mừng trở lại!</h2>
        <p className="text-sm text-gray-500 mt-1">Vui lòng đăng nhập để tiếp tục</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        {/* Input Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* Input Password */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-semibold text-gray-700">Mật khẩu</label>
            <a href="#" className="text-xs text-blue-600 hover:underline font-medium">Quên mật khẩu?</a>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-sm text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-200 text-center">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition duration-200 shadow-md hover:shadow-lg flex justify-center items-center disabled:bg-blue-400"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            'ĐĂNG NHẬP'
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Chưa có tài khoản? <Link href="/register" className="text-blue-600 font-bold hover:underline">Đăng ký ngay</Link>
      </div>
    </div>
  );
}