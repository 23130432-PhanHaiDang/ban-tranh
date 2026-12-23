export type VoucherType = 'percent' | 'fixed';

export interface Voucher {
    id: number;
    code: string;
    description: string;
    type: VoucherType; // percent: giảm theo %, fixed: giảm số tiền cố định
    value: number; // percent thì là 10 (= 10%), fixed thì là số tiền (VNĐ)
    minOrder: number; // giá trị đơn tối thiểu (VNĐ), 0 = không yêu cầu
    maxDiscount?: number; // mức giảm tối đa (chỉ dùng cho percent)
    expiresAt: string; // hạn dùng, dạng 2027-12-31T23:59:59
    active: boolean; // false = tạm tắt mã
    public: boolean; // true = hiện ở trang Khuyến mãi
}
