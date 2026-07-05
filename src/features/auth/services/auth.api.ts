import { fetchClient } from '@/core/fetchClient';
import { AuthResponse, RegisterRequest } from '../types';

export const loginApi = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await fetchClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Tài khoản hoặc mật khẩu không chính xác!');
    }

    return response.json();
};

export const registerApi = async (data: RegisterRequest): Promise<string> => {
    const response = await fetchClient('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Lỗi hệ thống');
        throw new Error(errorText || 'Email hoặc số điện thoại đã được sử dụng!');
    }

    return response.text();
};

export const adminLoginApi = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await fetchClient('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Tài khoản hoặc mật khẩu quản trị không chính xác!');
    }

    return response.json();
};