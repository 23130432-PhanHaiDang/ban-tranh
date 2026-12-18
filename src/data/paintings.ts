export interface Painting {
    id: number;
    title: string;
    price: number;
    category: 'phong-canh' | 'chan-dung' | 'truu-tuong' | 'tinh-vat';
    categoryName: string;
    artist: string;
    size: string;
    image: string;
}

export const paintings: Painting[] = [
    {
        id: 1,
        title: 'Biển xanh và cát vàng',
        price: 1500000,
        category: 'phong-canh',
        categoryName: 'Phong cảnh',
        artist: 'Nguyễn Văn A',
        size: '60 x 80 cm',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500',
    },
    {
        id: 2,
        title: 'Hoa anh đào mùa xuân',
        price: 1200000,
        category: 'tinh-vat',
        categoryName: 'Tĩnh vật',
        artist: 'Trần Thị B',
        size: '50 x 70 cm',
        image: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500',
    },
    {
        id: 3,
        title: 'Sương mù đồng cỏ',
        price: 2000000,
        category: 'phong-canh',
        categoryName: 'Phong cảnh',
        artist: 'Lê Văn C',
        size: '80 x 100 cm',
        image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=500',
    },
    {
        id: 4,
        title: 'Phố chiều hoàng hôn',
        price: 1800000,
        category: 'truu-tuong',
        categoryName: 'Trừu tượng',
        artist: 'Phạm Minh D',
        size: '70 x 90 cm',
        image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=500',
    },
    {
        id: 5,
        title: 'Ánh mắt thiếu nữ',
        price: 2500000,
        category: 'chan-dung',
        categoryName: 'Chân dung',
        artist: 'Hoàng Lan',
        size: '50 x 60 cm',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500',
    },
    {
        id: 6,
        title: 'Rừng thông buổi sớm',
        price: 1650000,
        category: 'phong-canh',
        categoryName: 'Phong cảnh',
        artist: 'Nguyễn Văn A',
        size: '60 x 90 cm',
        image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=500',
    },
    {
        id: 7,
        title: 'Sắc màu hỗn độn',
        price: 3100000,
        category: 'truu-tuong',
        categoryName: 'Trừu tượng',
        artist: 'Phạm Minh D',
        size: '90 x 120 cm',
        image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500',
    },
    {
        id: 8,
        title: 'Bình hoa gốm cổ',
        price: 1350000,
        category: 'tinh-vat',
        categoryName: 'Tĩnh vật',
        artist: 'Trần Thị B',
        size: '40 x 60 cm',
        image: 'https://images.unsplash.com/photo-1578926375605-eaf7559b1458?w=500',
    },
];