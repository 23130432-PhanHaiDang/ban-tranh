import type { Painting } from '../types/painting';
import type { Voucher } from '../types/voucher';

export function formatPrice(value: number): string {
    return `${value.toLocaleString('vi-VN')}đ`;
}

type Priced = Pick<Painting, 'price' | 'discountPercent'>;

// % giảm giá của tranh (0 = không khuyến mãi). Giá trị lạ (âm, từ 100 trở lên) coi như không giảm.
export function getDiscountPercent(painting: Priced): number {
    const percent = painting.discountPercent ?? 0;
    return percent > 0 && percent < 100 ? Math.round(percent) : 0;
}

// Giá bán thực tế sau khi giảm, làm tròn đến nghìn đồng cho gọn
export function getSalePrice(painting: Priced): number {
    const percent = getDiscountPercent(painting);
    if (percent === 0) return painting.price;
    return Math.round((painting.price * (100 - percent)) / 100 / 1000) * 1000;
}

export type VoucherCheck = { ok: true; discount: number } | { ok: false; message: string };

// Kiểm tra mã giảm giá với tạm tính hiện tại và trả về số tiền được giảm
export function checkVoucher(voucher: Voucher | undefined, subtotal: number): VoucherCheck {
    if (!voucher || !voucher.active) {
        return { ok: false, message: 'Mã giảm giá không tồn tại.' };
    }
    if (new Date(voucher.expiresAt).getTime() < Date.now()) {
        return { ok: false, message: 'Mã giảm giá đã hết hạn.' };
    }
    if (subtotal < voucher.minOrder) {
        return {
            ok: false,
            message: `Đơn hàng cần từ ${formatPrice(voucher.minOrder)} để dùng mã này.`,
        };
    }

    let discount = voucher.type === 'percent' ? Math.round((subtotal * voucher.value) / 100) : voucher.value;
    if (voucher.type === 'percent' && voucher.maxDiscount) {
        discount = Math.min(discount, voucher.maxDiscount);
    }
    // Không bao giờ giảm quá giá trị đơn hàng
    return { ok: true, discount: Math.min(discount, subtotal) };
}

// Mô tả ngắn mức giảm, ví dụ "Giảm 10%, tối đa 300.000đ"
export function describeVoucher(voucher: Voucher): string {
    if (voucher.type === 'fixed') return `Giảm ${formatPrice(voucher.value)}`;
    const max = voucher.maxDiscount ? `, tối đa ${formatPrice(voucher.maxDiscount)}` : '';
    return `Giảm ${voucher.value}%${max}`;
}
