// Chuẩn hóa chuỗi để so sánh không phân biệt hoa thường và dấu tiếng Việt.
// Ví dụ: "Biển Xanh" và "bien xanh" đều thành "bien xanh".
export function normalizeText(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase();
}
