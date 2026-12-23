import type { PaintingCategory } from '../data/categories';

export type { PaintingCategory };

export interface Painting {
    id: number;
    title: string;
    price: number; // giá gốc
    discountPercent?: number; // % giảm giá (không có hoặc 0 = không khuyến mãi)
    category: PaintingCategory;
    categoryName: string;
    artist: string;
    size: string;
    image: string;
    description: string;
    material: string;
    year?: number;
    stock: number; // 1 = tác phẩm độc bản còn hàng, 0 = hết hàng
}
