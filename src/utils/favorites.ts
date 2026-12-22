const FAVORITES_KEY = 'ban-tranh-favorites';

// Người chưa đăng nhập dùng chung một danh sách này
export const GUEST_OWNER = 'guest';

// Mỗi người (theo id tài khoản) có một danh sách id tranh yêu thích riêng
export type FavoritesByOwner = Record<string, number[]>;

// Đọc danh sách đã lưu (khi tải lại trang). Dữ liệu hỏng thì coi như chưa có gì.
export function getStoredFavorites(): FavoritesByOwner {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};

        const result: FavoritesByOwner = {};
        for (const [owner, ids] of Object.entries(parsed)) {
            if (Array.isArray(ids)) {
                result[owner] = ids.filter((id): id is number => typeof id === 'number');
            }
        }
        return result;
    } catch {
        return {};
    }
}

export function saveFavorites(byOwner: FavoritesByOwner) {
    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(byOwner));
    } catch {
        // Bộ nhớ đầy hoặc bị chặn: bỏ qua, danh sách vẫn chạy trong phiên hiện tại
    }
}
