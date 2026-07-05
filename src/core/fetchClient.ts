export const fetchClient = async (endpoint: string, options: RequestInit = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const isFormData = options.body instanceof FormData;

  // Chỉ định nghĩa header cơ bản, không ép buộc Content-Type ở đây
  const headers: Record<string, string> = {
    ...options.headers as Record<string, string>,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  // Nếu KHÔNG PHẢI FormData và KHÔNG CÓ Content-Type trong options.headers, mới tự thêm json
  if (!isFormData && !('Content-Type' in (options.headers || {}))) {
    headers['Content-Type'] = 'application/json';
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers, // Header đã được xử lý thông minh ở trên
  });

  if (response.status === 401 || response.status === 403) {
    if (typeof window !== 'undefined') {
      alert('Phiên đăng nhập hết hạn hoặc bạn không có quyền truy cập!');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  }

  return response;
};