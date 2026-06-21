
export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}
export interface RoleResponse {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface StaffResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  roleName: string;
  roleSlug: string;
  status: string;
}

export interface CreateRoleRequest {
  name: string;
  slug: string;
  description: string;
}