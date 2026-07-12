export interface StaffDTO {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    roleName: string;
    roleSlug: string;
    status: string;
}

export interface CreateStaffRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password?: string;
    roleId: number;
}