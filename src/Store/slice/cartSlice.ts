import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
    id: number;
    title: string;
    price: number;
    image: string;
    artist: string;
    quantity: number;
}

interface CartState {
    items: CartItem[];
}

const initialState: CartState = {
    items: [],
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        // 1. Thêm tranh vào giỏ
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const existing = state.items.find((item) => item.id === action.payload.id);
            if (existing) {
                existing.quantity += action.payload.quantity;
            } else {
                state.items.push(action.payload);
            }
        },
        // 2. Tăng hoặc giảm số lượng
        updateQuantity: (state, action: PayloadAction<{ id: number; amount: number }>) => {
            const item = state.items.find((i) => i.id === action.payload.id);
            if (item && item.quantity + action.payload.amount >= 1) {
                item.quantity += action.payload.amount;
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
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;