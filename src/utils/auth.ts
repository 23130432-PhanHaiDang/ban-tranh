import type { User } from '../types/auth';

const TOKEN_KEY = 'ban-tranh-token';
const USER_KEY = 'ban-tranh-user';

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
