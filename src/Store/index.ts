import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slice/cartSlice';
import authReducer from './slice/authSlice';
import favoriteReducer from './slice/favoriteSlice';
import { saveFavorites } from '../utils/favorites';
import { clearStoredAuth, saveAuth } from '../utils/auth';
import { saveCart } from '../utils/cart';

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        auth: authReducer,
        favorites: favoriteReducer,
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

// Tự động lưu giỏ hàng vào localStorage mỗi khi giỏ thay đổi
let lastItems = store.getState().cart.items;
store.subscribe(() => {
    const { items } = store.getState().cart;
    if (items === lastItems) return;
    lastItems = items;
    saveCart(items);
});

// Tự động lưu danh sách yêu thích
let lastFavorites = store.getState().favorites.byOwner;
store.subscribe(() => {
    const { byOwner } = store.getState().favorites;
    if (byOwner === lastFavorites) return;
    lastFavorites = byOwner;
    saveFavorites(byOwner);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
