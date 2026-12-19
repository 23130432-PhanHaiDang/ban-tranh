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

// Tự động lưu / xoá phiên đăng nhập trong localStorage mỗi khi state auth đổi
let lastToken = store.getState().auth.token;
store.subscribe(() => {
    const { token, user } = store.getState().auth;
    if (token === lastToken) return;
    lastToken = token;

    if (token && user) {
        saveAuth(token, user);
    } else {
        clearStoredAuth();
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
