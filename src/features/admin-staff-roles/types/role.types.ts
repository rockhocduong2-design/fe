export interface PermissionDTO {
  id: number;
  name: string;      
  slug: string;     
}

export interface MenuTreeDTO {
  id: number;
  name: string;     
  permissions: PermissionDTO[];
  children?: MenuTreeDTO[];
}

export interface RoleDTO {
  id: number;
  name: string;      
  slug: string;     
  description: string;
  menuIds: number[];
  permissionIds: number[];
}

export interface RoleRequestDTO {
  name: string;
  slug: string;
  description: string;
  menuIds: number[];
  permissionIds: number[];
}