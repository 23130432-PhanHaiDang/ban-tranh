import type { Painting } from '../types/painting';
import { formatPrice, getDiscountPercent, getSalePrice } from '../utils/price';

// Giá bán; nếu đang khuyến mãi thì kèm giá gốc gạch ngang
export default function PriceTag({ painting }: { painting: Pick<Painting, 'price' | 'discountPercent'> }) {
    return (
        <>
            {formatPrice(getSalePrice(painting))}
            {getDiscountPercent(painting) > 0 && <del className="old-price">{formatPrice(painting.price)}</del>}
        </>
    );
}
