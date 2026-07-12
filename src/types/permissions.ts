
export const PERMISSIONS = {
  // --- MENU ID 5 & 6: TỔNG QUAN & LỊCH BIỂU ---
  DASHBOARD_VIEW: 'dashboard_view',     // ID 1: Xem thống kê doanh thu
  TIMELINE_VIEW: 'timeline_view',       // ID 2: Xem sơ đồ phòng

  // --- MENU ID 7: LOẠI PHÒNG (ROOM TYPES) ---
  ROOM_TYPE_VIEW: 'room_type_view',     // ID 3: Xem loại phòng
  ROOM_TYPE_CREATE: 'room_type_create', // ID 4: Tạo mới loại phòng 
  ROOM_TYPE_UPDATE: 'room_type_update', // ID 5: Sửa loại phòng
  ROOM_TYPE_DELETE: 'room_type_delete', // ID 6: Xóa loại phòng

  // --- MENU ID 8: PHÒNG VẬT LÝ (ROOMS) ---
  ROOM_VIEW: 'room_view',               // ID 7: Xem phòng vật lý
  ROOM_MANAGE: 'room_manage',           // ID 8: Thêm/Sửa phòng
  ROOM_DELETE: 'room_delete',           // ID 9: Xóa phòng

  // --- MENU ID 11: ĐƠN ĐẶT PHÒNG & QUẦY (BOOKINGS) ---
  BOOKING_VIEW: 'booking_view',         // ID 10: Xem danh sách đơn
  BOOKING_CREATE: 'booking_create',     // ID 11: Tạo đơn mới tại quầy
  BOOKING_UPDATE: 'booking_update',     // ID 12: Duyệt / Cập nhật trạng thái
  BOOKING_EXECUTE: 'booking_execute',   // ID 13: Check-in / Check-out

  // --- MENU ID 14: LIÊN HỆ TỪ KHÁCH (CONTACTS) ---
  CONTACT_VIEW: 'contact_view',         // ID 14: Xem liên hệ
  CONTACT_UPDATE: 'contact_update',     // ID 15: Đánh dấu đã xử lý

  // --- MENU ID 15: NHÂN SỰ & PHÂN QUYỀN (STAFF) ---
  STAFF_VIEW: 'staff_view',             // ID 16: Xem danh sách nhân sự
  STAFF_MANAGE: 'staff_manage',         // ID 17: Cấp tài khoản & Phân quyền

  // --- MENU ID 9, 10, 13: DANH MỤC & SỰ CỐ ---
  AMENITY_MANAGE: 'amenity_manage',     // ID 18: Quản lý tiện ích
  SERVICE_MANAGE: 'service_manage',     // ID 19: Quản lý dịch vụ
  EXCEPTION_MANAGE: 'exception_manage', // ID 22: Quản lý sự cố

  // --- MENU ID 12: KHÁCH HÀNG (CUSTOMERS) ---
  CUSTOMER_VIEW: 'customer_view',       // ID 20: Xem khách hàng
  CUSTOMER_MANAGE: 'customer_manage',   // ID 21: Sửa/Khóa khách hàng
} as const;

// Kiểu dữ liệu tự động suy luận cho TypeScript
export type PermissionKey = typeof PERMISSIONS[keyof typeof PERMISSIONS];