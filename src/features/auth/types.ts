export type Role = 'ADMIN' | 'CUSTOMER' | 'RECEPTIONIST';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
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
  role?: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}