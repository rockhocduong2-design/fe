export const fetchClient = async (endpoint: string, options: RequestInit = {}) => {
  // Lấy token từ trình duyệt
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  // Thiết lập Header mặc định, đính kèm Bearer Token nếu có
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // URL gốc trỏ tới Backend Spring Boot của bạn
  const baseUrl = 'http://localhost:8080/api/v1';
  
  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  // Bắt lỗi Token hết hạn hoặc không có quyền (401, 403)
  if (response.status === 401 || response.status === 403) {
    if (typeof window !== 'undefined') {
      alert('Phiên đăng nhập hết hạn hoặc bạn không có quyền truy cập!');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.href = '/login'; // Đẩy về trang đăng nhập
    }
  }

  return response;
};