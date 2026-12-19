import axios from 'axios';
import { store } from '../Store';
import { logout } from '../Store/slice/authSlice';

// Địa chỉ API. Có thể đổi bằng biến môi trường VITE_API_URL trong file .env
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
    timeout: 10000,
});

// Gắn JWT vào header Authorization cho mọi request nếu đã đăng nhập
api.interceptors.request.use((config) => {
    const token = store.getState().auth.token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Nếu server trả 401 trong khi đang có token (hết hạn / không hợp lệ) thì đăng xuất.
// ProtectedRoute sẽ tự chuyển người dùng về trang đăng nhập.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401 && store.getState().auth.token) {
            store.dispatch(logout());
        }
        return Promise.reject(error);
    }
);
