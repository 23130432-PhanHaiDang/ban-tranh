const FAVORITES_KEY = 'ban-tranh-favorites';

// Danh sách id tranh yêu thích, tách theo người dùng ('guest' = chưa đăng nhập)
export type FavoritesByOwner = Record<string, number[]>;

export function getStoredFavorites(): FavoritesByOwner {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        const data: unknown = raw ? JSON.parse(raw) : {};
        return data && typeof data === 'object' && !Array.isArray(data) ? (data as FavoritesByOwner) : {};
    } catch {
        return {};
    }
}

export function saveFavorites(byOwner: FavoritesByOwner) {
    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(byOwner));
    } catch {
        // Trình duyệt chặn hoặc đầy bộ nhớ: vẫn dùng được nhưng không được lưu
    }
}
