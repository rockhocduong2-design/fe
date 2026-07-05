

export interface RoleDTO {
  slug: string;
  name: string;
}


export interface MenuDTO {
  name: string;
  slug: string;
  routePath: string;
  icon: string;
}

export interface AuthResponse {
  id: number;
  accessToken: string;
  refreshToken: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  role?: RoleDTO;
  roleSlug?: string;      
  menus: MenuDTO[];
  permissions: string[];
}

export interface StoredUserData {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: RoleDTO;
  permissions: string[];
}



export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}



