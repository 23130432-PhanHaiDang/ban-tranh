export interface OrderItem {
    paintingId: number;
    title: string;
    price: number;
    quantity: number;
}

export type OrderStatus = 'Chờ xác nhận' | 'Đang giao' | 'Hoàn thành' | 'Đã hủy';

export interface NewOrder {
    userId: number;
    customerName: string;
    firstName?: string;
    lastName?: string;
    country?: string;
    city?: string;
    email?: string;
    phone: string;
    address: string;
    note?: string;
    paymentMethod?: string;
    items: OrderItem[];
    subtotal?: number; // tạm tính trước khi áp mã giảm giá
    voucherCode?: string; // mã giảm giá đã dùng
    discountAmount?: number; // số tiền được giảm nhờ mã
    totalAmount: number;
    createdAt: string;
    status?: OrderStatus; // chưa có thì coi là 'Chờ xác nhận'
}

export interface Order extends NewOrder {
    id: string | number;
}
