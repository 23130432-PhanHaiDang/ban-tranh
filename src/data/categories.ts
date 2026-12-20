// Nguồn duy nhất cho danh mục tranh.
// Header, Footer, trang chủ, router và kiểu dữ liệu đều lấy từ đây,
// nên thêm hoặc đổi tên một thể loại chỉ cần sửa tại file này
// (và cập nhật `category`, `categoryName` của các tranh trong db.json).
export const categories = [
    { slug: 'phong-canh', name: 'Phong cảnh', path: '/phong-canh', title: 'Tranh phong cảnh' },
    { slug: 'chan-dung', name: 'Chân dung', path: '/chan-dung', title: 'Tranh chân dung' },
    { slug: 'truu-tuong', name: 'Trừu tượng', path: '/truu-tuong', title: 'Tranh trừu tượng' },
    { slug: 'tinh-vat', name: 'Tĩnh vật', path: '/tinh-vat', title: 'Tranh tĩnh vật' },
] as const;

export type Category = (typeof categories)[number];
export type PaintingCategory = Category['slug'];

export function getCategory(slug: string): Category | undefined {
    return categories.find((c) => c.slug === slug);
}
