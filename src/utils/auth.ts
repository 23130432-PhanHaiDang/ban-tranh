import axios from 'axios';
import type { User } from '../types/auth';

const TOKEN_KEY = 'ban-tranh-token';
const USER_KEY = 'ban-tranh-user';

// json-server-auth trả lỗi dạng chuỗi tiếng Anh, dịch sang tiếng Việt để hiển thị
const AUTH_ERRORS: Record<string, string> = {
    'Email already exists': 'Email này đã được đăng ký.',
    'Cannot find user': 'Email hoặc mật khẩu không đúng.',
    'Incorrect password': 'Email hoặc mật khẩu không đúng.',
    'Email format is invalid': 'Email không hợp lệ.',
    'Password is too short': 'Mật khẩu quá ngắn.',
    'Email and password are required': 'Vui lòng nhập email và mật khẩu.',
};

export function getAuthErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        // Không có response = không kết nối được server
        if (!err.response) {
            return 'Không thể kết nối tới máy chủ. Hãy chắc chắn server đang chạy (npm run server).';
        }
        const data = err.response.data;
        if (typeof data === 'string' && AUTH_ERRORS[data]) {
            return AUTH_ERRORS[data];
        }
    }
    return 'Có lỗi xảy ra, vui lòng thử lại.';
}

// Kiểm tra JWT đã hết hạn chưa bằng cách đọc trường "exp" trong payload
export function isTokenExpired(token: string): boolean {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64)) as { exp?: number };
        if (!payload.exp) return true;
        return payload.exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}

export function clearStoredAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export function saveAuth(token: string, user: User) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Đọc phiên đăng nhập đã lưu (khi tải lại trang). Token hết hạn hoặc hỏng thì bỏ.
export function getStoredAuth(): { token: string | null; user: User | null } {
    try {
        const token = localStorage.getItem(TOKEN_KEY);
        const rawUser = localStorage.getItem(USER_KEY);

        if (!token || !rawUser || isTokenExpired(token)) {
            clearStoredAuth();
            return { token: null, user: null };
        }
        return { token, user: JSON.parse(rawUser) as User };
    } catch {
        clearStoredAuth();
        return { token: null, user: null };
    }
}
