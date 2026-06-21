'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminLoginApi } from '../services/auth.api';

export default function AdminLoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await adminLoginApi(email, password);

            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('user', JSON.stringify({
                id: data.id,
                fullName: data.fullName,
                email: data.email,
                role: data.role
            }));

            if (data.role === 'ADMIN') {
                router.push('/admin/dashboard');
            } else if (data.role === 'RECEPTIONIST') {
                router.push('/receptionist/timeline');
            } else {
                throw new Error('Tài khoản không có quyền truy cập hệ thống nội bộ.');
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
            <div className="text-center mb-8">
                <div className="inline-block bg-blue-500 p-3 rounded-full mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-white tracking-wider">CỔNG NỘI BỘ</h2>
                <p className="text-sm text-slate-400 mt-2">Đăng nhập dành cho Quản trị viên & Lễ tân</p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-5">
                <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-1">Email nội bộ</label>
                    <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@hotel.com" className="w-full px-4 py-3 bg-slate-900 border border-slate-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition placeholder-slate-600" />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-1">Mật khẩu</label>
                    <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 bg-slate-900 border border-slate-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition placeholder-slate-600" />
                </div>

                {error && <div className="text-sm text-red-400 font-medium bg-red-900/30 p-3 rounded-lg border border-red-800 text-center">{error}</div>}

                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition duration-200 shadow-lg flex justify-center items-center mt-6">
                    {loading ? 'Đang xác thực...' : 'ĐĂNG NHẬP HỆ THỐNG'}
                </button>
            </form>
        </div>
    );
}