import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { syncPrices } from '../Store/slice/cartSlice';
import type { Painting } from '../types/painting';
import { getSalePrice } from '../utils/price';
import { useAxios } from './useAxios';

// Giỏ hàng được lưu lâu trên trình duyệt nên giá có thể cũ (khuyến mãi mới bật hoặc đã hết).
// Trang giỏ hàng và thanh toán gọi hook này để cập nhật lại theo giá hiện tại.
export function useSyncCartPrices() {
    const dispatch = useDispatch();
    const { data, loading } = useAxios<Painting[]>('/paintings');

    useEffect(() => {
        if (!data) return;
        dispatch(syncPrices(data.map((p) => ({ id: p.id, price: getSalePrice(p), originalPrice: p.price }))));
    }, [data, dispatch]);

    return { syncing: loading };
}
