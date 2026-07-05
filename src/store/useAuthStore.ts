import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Định nghĩa khuôn mẫu dữ liệu dựa theo JSON Backend trả về
interface Menu {
  name: string;
  slug: string;
  routePath: string;
  icon: string;
}

interface User {
  id: number;
  fullName: string;
  email: string;
  roleSlug: string;
  menus: Menu[];
  permissions: string[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  // Hàm gọi khi đăng nhập thành công
  setLoginData: (token: string, user: User) => void;
  // Hàm gọi khi đăng xuất
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hasHydrated: false, // 2. Mặc định là false
      setHasHydrated: (state) => set({ hasHydrated: state }),
      setLoginData: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: 'staff-auth-storage', // Tên key lưu trong LocalStorage
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true); 
      },
    }
  )
);