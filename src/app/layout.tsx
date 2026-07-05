import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// ============================================================================
// 1. CẤU HÌNH FONT CHỮ (TYPOGRAPHY)
// ============================================================================
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap", // Tối ưu hiệu suất load font
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// ============================================================================
// 2. CẤU HÌNH SEO & METADATA THÔNG TIN DỰ ÁN
// ============================================================================
export const metadata: Metadata = {
  title: {
    template: "%s | Khách Sạn NPT", // Khuôn mẫu cho các trang con (VD: Đăng nhập | Khách Sạn NPT)
    default: "Khách Sạn NPT - Đặt phòng trực tuyến", // Tiêu đề trang chủ
  },
  description: "Hệ thống quản lý và đặt phòng Khách Sạn NPT hiện đại, tiện lợi.",
  keywords: ["khách sạn", "đặt phòng", "booking", "hotel", "NPT"],
  authors: [{ name: "Nguyễn Phi Thưởng" }],
  icons: {
    icon: "/favicon.ico", // Đảm bảo bạn có file favicon.ico trong thư mục public
  },
};

// ============================================================================
// 3. COMPONENT GỐC (ROOT LAYOUT)
// ============================================================================
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Đổi lang="en" thành "vi" để trình duyệt và Google hiểu đây là web tiếng Việt
    <html lang="vi" suppressHydrationWarning>
      <body 
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen flex flex-col bg-gray-50 text-slate-900`}
      >
        {/* Nơi render các Layout con (Customer Layout hoặc Staff Portal Layout) */}
        {children}

        {/* MẸO: Sau này nếu bạn dùng thư viện thông báo (như react-hot-toast),
            bạn sẽ đặt thẻ <Toaster /> ở ngay đây để nó bao phủ toàn bộ hệ thống */}
      </body>
    </html>
  );
}