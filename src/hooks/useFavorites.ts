import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { clearFavorites, toggleFavorite } from '../Store/slice/favoriteSlice';
import { GUEST_OWNER } from '../utils/favorites';

// Dùng chung một mảng rỗng để không tạo mảng mới ở mỗi lần render
const EMPTY: number[] = [];

// Danh sách yêu thích của người đang dùng (tài khoản đang đăng nhập, hoặc khách)
export function useFavorites() {
    const dispatch = useDispatch();

    const owner = useSelector((state: RootState) =>
        state.auth.user ? String(state.auth.user.id) : GUEST_OWNER
    );
    const ids = useSelector((state: RootState) => state.favorites.byOwner[owner] ?? EMPTY);

    const isFavorite = useCallback((id: number) => ids.includes(id), [ids]);

    const toggle = useCallback(
        (id: number) => dispatch(toggleFavorite({ owner, id })),
        [dispatch, owner]
    );

    const clear = useCallback(() => dispatch(clearFavorites(owner)), [dispatch, owner]);

    return { ids, isFavorite, toggle, clear };
}
