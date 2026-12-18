export type PaintingCategory = 'phong-canh' | 'chan-dung' | 'truu-tuong' | 'tinh-vat';

export interface Painting {
    id: number;
    title: string;
    price: number;
    category: PaintingCategory;
    categoryName: string;
    artist: string;
    size: string;
    image: string;
}
