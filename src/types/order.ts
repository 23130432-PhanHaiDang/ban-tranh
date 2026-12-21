export interface OrderItem {
    paintingId: number;
    title: string;
    price: number;
    quantity: number;
}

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
    totalAmount: number;
    createdAt: string;
}

export interface Order extends NewOrder {
    id: string | number;
}
