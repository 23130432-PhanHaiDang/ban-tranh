import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getStoredFavorites, type FavoritesByOwner } from '../../utils/favorites';

interface FavoriteState {
    byOwner: FavoritesByOwner;
}

const initialState: FavoriteState = {
    byOwner: getStoredFavorites(),
};

const favoriteSlice = createSlice({
    name: 'favorites',
    initialState,
    reducers: {
        // Bấm lần 1 thì thêm (mới nhất đứng đầu), bấm lần 2 thì bỏ
        toggleFavorite: (state, action: PayloadAction<{ owner: string; id: number }>) => {
            const { owner, id } = action.payload;
            const ids = state.byOwner[owner] ?? [];
            state.byOwner[owner] = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
        },
    },
});

export const { toggleFavorite } = favoriteSlice.actions;
export default favoriteSlice.reducer;
