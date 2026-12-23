import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { addToCart } from '../Store/slice/cartSlice';
import type { Painting } from '../types/painting';
import FavoriteButton from './FavoriteButton';
import PriceTag from './PriceTag';
import { getDiscountPercent, getSalePrice } from '../utils/price';

/* Nút "Thêm vào giỏ" (tự kiểm tra tồn kho và số lượng trong giỏ)  */
function AddToCartButton({ painting }: { painting: Painting }) {
    const dispatch = useDispatch();
    const [added, setAdded] = useState(false);
    const timerRef = useRef<number | undefined>(undefined);

    // Số lượng bức tranh này đang có trong giỏ để không cho thêm quá tồn kho
    const inCart = useSelector(
        (state: RootState) => state.cart.items.find((i) => i.id === painting.id)?.quantity ?? 0
    );
    const soldOut = painting.stock <= 0;
    const full = !soldOut && inCart >= painting.stock;

    // Dọn timer khi thẻ bị gỡ khỏi màn hình
    useEffect(() => () => window.clearTimeout(timerRef.current), []);

    const handleAdd = () => {
        if (soldOut || full) return;
        dispatch(
            addToCart({
                id: painting.id,
                title: painting.title,
                price: getSalePrice(painting),
                originalPrice: painting.price,
                image: painting.image,
                artist: painting.artist,
                quantity: 1,
                stock: painting.stock,
            })
        );
        setAdded(true);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setAdded(false), 1500);
    };

    return (
        <button
            type="button"
            className={`btn-add-cart ${added ? 'added' : ''}`}
            onClick={handleAdd}
            disabled={soldOut || (full && !added)}
        >
            {soldOut ? (
                'Hết hàng'
            ) : added ? (
                <>
                    <i className="bi bi-check-lg"></i> Đã thêm
                </>
            ) : full ? (
                <>
                    <i className="bi bi-check-lg"></i> Đã có trong giỏ
                </>
            ) : (
                <>
                    <i className="bi bi-cart-plus"></i> Thêm vào giỏ
                </>
            )}
        </button>
    );
}

/*  Ảnh tranh (có nhãn "Hết hàng" khi stock = 0) */
function PaintingThumb({ painting }: { painting: Painting }) {
    const soldOut = painting.stock <= 0;
    const discount = getDiscountPercent(painting);
    return (
        <div className={`painting-thumb ${soldOut ? 'sold-out' : ''}`}>
            <img src={painting.image} alt={painting.title} loading="lazy" />
            {soldOut && <span className="sold-out-badge">Hết hàng</span>}
            {!soldOut && discount > 0 && <span className="discount-badge">-{discount}%</span>}
        </div>
    );
}

/*  Thẻ tranh dùng chung */
interface PaintingCardProps {
    painting: Painting;
    // true: kiểu thẻ ở trang chủ (có kích thước + nút thêm vào giỏ)
    showAddToCart?: boolean;
}

export default function PaintingCard({ painting, showAddToCart = false }: PaintingCardProps) {
    const detailPath = `/tranh/${painting.id}`;

    if (showAddToCart) {
        return (
            <div className="painting-card home-card">
                <Link to={detailPath} className="home-card-link">
                    <PaintingThumb painting={painting} />
                    <div className="painting-info">
                        <span className="home-card-category">{painting.categoryName}</span>
                        <h3>{painting.title}</h3>
                        <span className="home-card-artist">Họa sĩ: {painting.artist}</span>
                        <span className="home-card-size">{painting.size}</span>
                        <p>
                            <PriceTag painting={painting} />
                        </p>
                    </div>
                </Link>
                <div className="home-card-actions">
                    <AddToCartButton painting={painting} />
                    <FavoriteButton paintingId={painting.id} />
                </div>
            </div>
        );
    }

    // Cả thẻ là một liên kết thật: mở tab mới bằng chuột giữa / chuột phải được, và dùng được bàn phím
    return (
        <div className="favorite-wrap">
            <Link to={detailPath} className="painting-card painting-card-link">
                <PaintingThumb painting={painting} />
                <div className="painting-info">
                    <span className="painting-category">{painting.categoryName}</span>
                    <h3>{painting.title}</h3>
                    <p className="painting-artist">Họa sĩ: {painting.artist}</p>
                    <p className="painting-price">
                        <PriceTag painting={painting} />
                    </p>
                </div>
            </Link>
            {/* Nút nằm ngoài liên kết để bấm tim không mở trang chi tiết */}
            <FavoriteButton paintingId={painting.id} />
        </div>
    );
}
