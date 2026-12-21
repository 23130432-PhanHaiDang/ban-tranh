import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { logout } from './authSlice';
import { getStoredCart } from '../../utils/cart';

export interface CartItem {
    id: number;
    title: string;
    price: number;
    image: string;
    artist: string;
    quantity: number;
    stock: number; // số lượng tối đa được mua (tồn kho của bức tranh)
}

interface CartState {
    items: CartItem[];
}

// Khôi phục giỏ hàng từ localStorage khi tải lại trang
const initialState: CartState = {
    items: getStoredCart(),
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        // 1. Thêm tranh vào giỏ (không vượt quá tồn kho)
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const { stock } = action.payload;
            const existing = state.items.find((item) => item.id === action.payload.id);
            if (existing) {
                existing.stock = stock;
                existing.quantity = Math.min(stock, existing.quantity + action.payload.quantity);
            } else {
                const quantity = Math.min(stock, action.payload.quantity);
                if (quantity > 0) {
                    state.items.push({ ...action.payload, quantity });
                }
            }
        },
        // 2. Tăng hoặc giảm số lượng (tối thiểu 1, tối đa bằng tồn kho)
        updateQuantity: (state, action: PayloadAction<{ id: number; amount: number }>) => {
            const item = state.items.find((i) => i.id === action.payload.id);
            if (!item) return;
            const next = item.quantity + action.payload.amount;
            if (next >= 1 && next <= item.stock) {
                item.quantity = next;
            }
        },
        // 3. Xóa 1 bức tranh khỏi giỏ
        removeFromCart: (state, action: PayloadAction<number>) => {
            state.items = state.items.filter((item) => item.id !== action.payload);
        },
        // 4. Xóa sạch giỏ hàng sau khi đặt hàng
        clearCart: (state) => {
            state.items = [];
        },
    },
    // Đăng xuất (kể cả do hết phiên) thì xóa giỏ, tránh người sau nhìn thấy
    extraReducers: (builder) => {
        builder.addCase(logout, (state) => {
            state.items = [];
        });
    },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;