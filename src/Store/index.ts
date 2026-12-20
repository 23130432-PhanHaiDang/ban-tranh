import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slice/cartSlice';
import authReducer from './slice/authSlice';
import { clearStoredAuth, saveAuth } from '../utils/auth';

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        auth: authReducer,
    },
});

// Tự động lưu / xoá phiên đăng nhập trong localStorage mỗi khi token hoặc thông tin user đổi
let lastToken = store.getState().auth.token;
let lastUser = store.getState().auth.user;
store.subscribe(() => {
    const { token, user } = store.getState().auth;
    if (token === lastToken && user === lastUser) return;
    lastToken = token;
    lastUser = user;

    if (token && user) {
        saveAuth(token, user);
    } else {
        clearStoredAuth();
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
