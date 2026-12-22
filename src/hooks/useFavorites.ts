import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { toggleFavorite } from '../Store/slice/favoriteSlice';

const EMPTY: number[] = [];

// Danh sách yêu thích của người đang dùng (đã đăng nhập hoặc khách)
export function useFavorites() {
    const dispatch = useDispatch();
    const owner = useSelector((state: RootState) => (state.auth.user ? String(state.auth.user.id) : 'guest'));
    const ids = useSelector((state: RootState) => state.favorites.byOwner[owner] ?? EMPTY);

    return {
        ids,
        toggle: (id: number) => dispatch(toggleFavorite({ owner, id })),
    };
}
