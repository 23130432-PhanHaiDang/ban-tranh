import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getStoredFavorites, type FavoritesByOwner } from '../../utils/favorites';

interface FavoriteState {
    // key: id tài khoản (hoặc "guest"), value: id các tranh đã thích, tranh mới thích nằm đầu
    byOwner: FavoritesByOwner;
}

// Khôi phục danh sách từ localStorage khi tải lại trang
const initialState: FavoriteState = {
    byOwner: getStoredFavorites(),
};

const favoriteSlice = createSlice({
    name: 'favorites',
    initialState,
    reducers: {
        // Bấm tim: chưa thích thì thêm vào đầu danh sách, đã thích thì bỏ ra
        toggleFavorite: (state, action: PayloadAction<{ owner: string; id: number }>) => {
            const { owner, id } = action.payload;
            const current = state.byOwner[owner] ?? [];
            state.byOwner[owner] = current.includes(id)
                ? current.filter((item) => item !== id)
                : [id, ...current];
        },
        // Xóa toàn bộ danh sách yêu thích của một người
        clearFavorites: (state, action: PayloadAction<string>) => {
            state.byOwner[action.payload] = [];
        },
    },
});

export const { toggleFavorite, clearFavorites } = favoriteSlice.actions;
export default favoriteSlice.reducer;
