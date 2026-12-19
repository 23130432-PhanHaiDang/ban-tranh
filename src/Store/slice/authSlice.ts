import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse, User } from '../../types/auth';
import { getStoredAuth } from '../../utils/auth';

interface AuthState {
    user: User | null;
    token: string | null;
}

// Khôi phục phiên đăng nhập từ localStorage khi tải lại trang
const initialState: AuthState = getStoredAuth();

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess: (state, action: PayloadAction<AuthResponse>) => {
            state.token = action.payload.accessToken;
            state.user = action.payload.user;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
        },
    },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
