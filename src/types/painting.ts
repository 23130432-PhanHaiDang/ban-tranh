import type { PaintingCategory } from '../data/categories';

export type { PaintingCategory };

export interface Painting {
    id: number;
    title: string;
    price: number;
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
