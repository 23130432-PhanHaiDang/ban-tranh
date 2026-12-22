import type { CartItem } from '../Store/slice/cartSlice';

const CART_KEY = 'ban-tranh-cart';

// Đọc giỏ hàng đã lưu (khi tải lại trang). Dữ liệu hỏng thì coi như giỏ trống.
export function getStoredCart(): CartItem[] {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
        return [];
    }
}

export function saveCart(items: CartItem[]) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
        // Bộ nhớ đầy hoặc bị chặn: bỏ qua, giỏ hàng vẫn chạy trong phiên hiện tại
    }
}
