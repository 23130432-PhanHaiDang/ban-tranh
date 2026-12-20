export type SizeGroup = 'small' | 'medium' | 'large';

// Nhóm kích thước theo diện tích (cm²), dùng cho bộ lọc ở trang danh sách tranh
export const SIZE_GROUPS: { value: SizeGroup; label: string }[] = [
    { value: 'small', label: 'Nhỏ (đến 3.000 cm²)' },
    { value: 'medium', label: 'Vừa (3.000 – 6.000 cm²)' },
    { value: 'large', label: 'Lớn (trên 6.000 cm²)' },
];

// Đọc chuỗi như "60 x 80 cm" rồi tính diện tích để xếp nhóm.
// Trả về null nếu chuỗi không đúng dạng "dài x rộng".
export function getSizeGroup(size: string): SizeGroup | null {
    const match = size.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i);
    if (!match) return null;

    const width = parseFloat(match[1].replace(',', '.'));
    const height = parseFloat(match[2].replace(',', '.'));
    const area = width * height;

    if (area <= 3000) return 'small';
    if (area <= 6000) return 'medium';
    return 'large';
}
