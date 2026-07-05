'use client';

import React, { useEffect, useState } from 'react';
import { CustomerResponse } from '@/features/admin-customers/types';
import { getAllCustomers, changeCustomerStatus } from '@/features/admin-customers/services/customer.api';

export default function AdminCustomersPage() {
    const [customers, setCustomers] = useState<CustomerResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // State để lưu từ khóa tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const data = await getAllCustomers();
            setCustomers(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Logic lọc dữ liệu: Tìm theo Tên, Email hoặc Số điện thoại
    const filteredCustomers = customers.filter(customer => {
        const searchString = `${customer.firstName} ${customer.lastName} ${customer.email} ${customer.phone}`.toLowerCase();
        return searchString.includes(searchTerm.toLowerCase());
    });

    // Hàm xử lý Khóa / Mở Khóa tài khoản
    const handleToggleStatus = async (id: number, currentStatus: string) => {
        // Đảm bảo đồng bộ chữ thường với logic Backend ("active" hoặc "banned")
        const normalizedStatus = currentStatus.toLowerCase();
        const newStatus = normalizedStatus === 'active' ? 'banned' : 'active';

        // Hiển thị hộp thoại xác nhận nhanh
        const actionName = newStatus === 'banned' ? 'KHÓA' : 'MỞ KHÓA';
        if (!window.confirm(`Bạn có chắc chắn muốn ${actionName} tài khoản này không?`)) return;

        try {
            const message = await changeCustomerStatus(id, newStatus);
            alert(message); // Hiển thị câu "Đã KHÓA tài khoản..." từ Backend
            fetchData();    // Tải lại bảng dữ liệu để cập nhật trạng thái mới
        } catch (err: any) {
            alert(err.message);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[80vh]">

            {/* HEADER & THANH TÌM KIẾM */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quản Lý Khách Hàng</h2>
                    <p className="text-sm text-gray-500 mt-1">Tra cứu thông tin tài khoản và lịch sử giao dịch của khách hàng.</p>
                </div>

                {/* Ô Search */}
                <div className="w-full md:w-72 relative">
                    <input
                        type="text"
                        placeholder="Tìm tên, email, sđt..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition text-sm"
                    />
                    <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* HIỂN THỊ TRẠNG THÁI TẢI DỮ LIỆU */}
            {loading && <div className="text-center py-12 text-gray-500 font-medium">Đang tải dữ liệu khách hàng...</div>}
            {error && <div className="text-center py-12 text-red-500 font-medium">⚠️ {error}</div>}

            {/* BẢNG DANH SÁCH KHÁCH HÀNG */}
            {!loading && !error && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                                <th className="p-4 rounded-tl-lg">ID</th>
                                <th className="p-4">Họ & Tên</th>
                                <th className="p-4">Thông tin liên lạc</th>
                                <th className="p-4 text-center">Trạng Thái</th>
                                <th className="p-4 text-center rounded-tr-lg">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-800">
                            {filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">
                                        {searchTerm ? 'Không tìm thấy khách hàng nào khớp với từ khóa.' : 'Chưa có dữ liệu khách hàng.'}
                                    </td>
                                </tr>
                            ) : (
                                filteredCustomers.map((customer) => (
                                    <tr key={customer.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                                        <td className="p-4 font-semibold text-gray-500">#{customer.id}</td>

                                        <td className="p-4">
                                            <p className="font-bold text-gray-900">{customer.lastName} {customer.firstName}</p>
                                        </td>

                                        <td className="p-4">
                                            <p className="font-medium text-blue-600 text-xs">{customer.email}</p>
                                            <p className="text-gray-500 text-xs mt-0.5">📞 {customer.phone}</p>
                                        </td>

                                        <td className="p-4 text-center">
                                            <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold uppercase border ${customer.status.toLowerCase() === 'active'
                                                ? 'bg-green-50 text-green-700 border-green-200'
                                                : 'bg-red-50 text-red-700 border-red-200' // Màu đỏ cho trạng thái banned
                                                }`}>
                                                {customer.status}
                                            </span>
                                        </td>

                                        <td className="p-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                {/* NÚT KHÓA / MỞ KHÓA TÀI KHOẢN */}
                                                <button
                                                    onClick={() => handleToggleStatus(customer.id, customer.status)}
                                                    className={`px-3 py-1.5 rounded text-xs font-semibold transition shadow-sm border ${customer.status.toLowerCase() === 'active'
                                                        ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                                        : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'
                                                        }`}
                                                >
                                                    {customer.status.toLowerCase() === 'active' ? 'Khóa TK' : 'Mở Khóa'}
                                                </button>

                                                {/* NÚT XEM CHI TIẾT CŨ */}
                                                <button className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 px-3 py-1.5 rounded text-xs font-semibold transition shadow-sm">
                                                    Chi tiết
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    <div className="mt-4 text-xs text-gray-500 text-right">
                        Hiển thị tổng cộng <b>{filteredCustomers.length}</b> khách hàng
                    </div>
                </div>
            )}
        </div>
    );
}