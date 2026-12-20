export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
}

// Các trường người dùng được phép tự sửa ở trang thông tin cá nhân
export interface UpdateProfilePayload {
    name: string;
    phone: string;
    address: string;
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload extends LoginPayload {
    name: string;
}
