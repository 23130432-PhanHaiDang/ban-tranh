export interface OrderItem {
    paintingId: number;
    title: string;
    price: number;
    quantity: number;
}

export interface NewOrder {
    customerName: string;
    phone: string;
    address: string;
    items: OrderItem[];
    totalAmount: number;
    createdAt: string;
}

export interface Order extends NewOrder {
    id: string | number;
}
