import { AuthResponse, RegisterRequest } from '../types';

export const loginApi = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await fetch('http://localhost:8080/api/v1/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        // Thử lấy message lỗi từ backend (nếu có), nếu không có thì báo lỗi chung
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Tài khoản hoặc mật khẩu không chính xác!');
    }

    return response.json();
};

export const registerApi = async (data: RegisterRequest): Promise<string> => {
    const response = await fetch('http://localhost:8080/api/v1/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Lỗi hệ thống');
        throw new Error(errorText || 'Email hoặc số điện thoại đã được sử dụng!');
    }

    return response.text(); // Trả về chuỗi thông báo từ backend
};

export const adminLoginApi = async (email: string, password: string): Promise<AuthResponse> => {
    // Thay thế bằng đường dẫn API đăng nhập nhân viên thực tế của Backend
    const response = await fetch('http://localhost:8080/api/v1/admin/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Tài khoản hoặc mật khẩu quản trị không chính xác!');
    }

    return response.json();
};