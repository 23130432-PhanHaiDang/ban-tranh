import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { addToCart } from '../Store/slice/cartSlice';
import { useAxios } from '../hooks/useAxios';
import RelatedPaintings from '../components/RelatedPaintings';
import { getCategory } from '../data/categories';
import type { Painting } from '../types/painting';
import PaintingReviews from '../components/PaintingReviews';
import FavoriteButton from '../components/FavoriteButton';
import PriceTag from '../components/PriceTag';
import { getDiscountPercent, getSalePrice } from '../utils/price';

export default function PaintingsDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [quantity, setQuantity] = useState(1);
    const [addedCount, setAddedCount] = useState(0); // số lượng vừa thêm (0 = ẩn thông báo)
    const timerRef = useRef<number | undefined>(undefined);

    const dispatch = useDispatch();

    // Số lượng bức tranh này đang có trong giỏ (0 nếu chưa có)
    const inCart = useSelector(
        (state: RootState) => state.cart.items.find((item) => item.id === Number(id))?.quantity ?? 0
    );

    // Chỉ lấy đúng 1 bức tranh theo id trên đường dẫn (GET /paintings/:id)
    const { data: painting, loading, error, notFound, refetch } = useAxios<Painting>(`/paintings/${id}`);

    // Khi bấm sang tranh liên quan khác, tự động cuộn lên đầu và reset số lượng
    useEffect(() => {
        window.scrollTo(0, 0);
        setQuantity(1);
        setAddedCount(0);
    }, [id]);

    // Dọn timer khi rời trang
    useEffect(() => () => window.clearTimeout(timerRef.current), []);

    if (loading) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải thông tin tranh...</p>
            </main>
        );
    }

    // id không tồn tại (server trả 404)
    if (notFound) {
        return (
            <main className="container main-content empty-state">
                <h2>Không tìm thấy bức tranh này!</h2>
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/tat-ca')}>
                    Quay lại Tất cả tranh
                </button>
            </main>
        );
    }

    // Lỗi kết nối máy chủ hoặc chưa có dữ liệu
    if (error || !painting) {
        return (
            <main className="container main-content empty-state">
                <p>{error ?? 'Không thể tải thông tin tranh.'}</p>
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                    Thử lại
                </button>
            </main>
        );
    }

    // ----- Tồn kho -----
    const soldOut = painting.stock <= 0;
    // Còn được thêm bao nhiêu bức nữa (tồn kho trừ đi số đã có trong giỏ)
    const remaining = Math.max(0, painting.stock - inCart);
    const reachedLimit = !soldOut && remaining === 0; // đã thêm đủ số lượng vào giỏ
    const selectedQuantity = Math.min(quantity, Math.max(remaining, 1));
    const category = getCategory(painting.category);

    const dispatchAddToCart = () => {
        dispatch(
            addToCart({
                id: painting.id,
                title: painting.title,
                price: getSalePrice(painting),
                originalPrice: painting.price,
                image: painting.image,
                artist: painting.artist,
                quantity: selectedQuantity,
                stock: painting.stock,
            })
        );
    };

    const handleAddToCart = () => {
        if (remaining === 0) return;
        dispatchAddToCart();
        setAddedCount(selectedQuantity);
        setQuantity(1);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setAddedCount(0), 2500);
    };

    // Mua ngay: thêm vào giỏ (nếu còn được thêm) rồi sang trang giỏ hàng.
    // Chưa đăng nhập thì ProtectedRoute tự chuyển sang trang đăng nhập và nhớ trang quay lại.
    const handleBuyNow = () => {
        if (remaining > 0) dispatchAddToCart();
        navigate('/gio-hang');
    };

    return (
        <main className="container main-content">
            {/* Đường dẫn: Trang chủ › Thể loại › Tên tranh */}
            <nav className="breadcrumb" aria-label="Đường dẫn">
                <Link to="/">Trang chủ</Link>
                <span className="breadcrumb-sep" aria-hidden="true">›</span>
                {category ? (
                    <Link to={category.path}>{painting.categoryName}</Link>
                ) : (
                    <Link to="/tat-ca">Tất cả tranh</Link>
                )}
                <span className="breadcrumb-sep" aria-hidden="true">›</span>
                <span className="breadcrumb-current" aria-current="page">{painting.title}</span>
            </nav>

            {/* Khung chi tiết 2 cột */}
            <div className="detail-layout">
                {/* Cột trái: Ảnh lớn */}
                <div className="detail-image">
                    <img src={painting.image} alt={painting.title} />
                </div>

                {/* Cột phải: Thông tin */}
                <div className="detail-info">
                    <span className="painting-category">{painting.categoryName}</span>
                    <h1 className="detail-title">{painting.title}</h1>
                    <p className="detail-price">
                        <PriceTag painting={painting} />
                        {getDiscountPercent(painting) > 0 && (
                            <span className="discount-pill">-{getDiscountPercent(painting)}%</span>
                        )}
                    </p>

                    <div className="detail-specs">
                        <p><strong>Họa sĩ:</strong> {painting.artist}</p>
                        <p><strong>Kích thước:</strong> {painting.size}</p>
                        <p><strong>Chất liệu:</strong> {painting.material}</p>
                        {painting.year && <p><strong>Năm sáng tác:</strong> {painting.year}</p>}
                        <p>
                            <strong>Tình trạng:</strong>{' '}
                            {soldOut
                                ? 'Hết hàng'
                                : painting.stock === 1
                                    ? 'Tác phẩm độc bản, còn hàng'
                                    : `Còn ${painting.stock} bức`}
                        </p>
                    </div>

                    <p className="detail-desc">{painting.description}</p>

                    <FavoriteButton paintingId={painting.id} withLabel />

                    {/* Khu vực mua hàng: tùy theo tình trạng kho và giỏ hàng */}
                    {soldOut ? (
                        <p className="stock-note stock-note-out">Tác phẩm này hiện đã hết hàng.</p>
                    ) : reachedLimit ? (
                        <>
                            <p className="stock-note">
                                <i className="bi bi-check-circle-fill"></i>{' '}
                                {painting.stock === 1
                                    ? 'Bức tranh này đã có trong giỏ hàng của bạn.'
                                    : `Bạn đã thêm tối đa ${painting.stock} bức vào giỏ hàng.`}
                            </p>
                            <div className="detail-actions">
                                <button className="btn-primary" onClick={() => navigate('/gio-hang')}>
                                    <i className="bi bi-cart-check"></i> Xem giỏ hàng
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="detail-actions">
                                {/* Chỉ hiện ô chọn số lượng khi có thể mua từ 2 bức trở lên */}
                                {remaining > 1 && (
                                    <div className="quantity-box">
                                        <button
                                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                            disabled={selectedQuantity <= 1}
                                        >
                                            -
                                        </button>
                                        <span>{selectedQuantity}</span>
                                        <button
                                            onClick={() => setQuantity((q) => Math.min(remaining, q + 1))}
                                            disabled={selectedQuantity >= remaining}
                                        >
                                            +
                                        </button>
                                    </div>
                                )}

                                <button className="btn-primary" onClick={handleAddToCart}>
                                    <i className="bi bi-cart-plus"></i> Thêm vào giỏ hàng
                                </button>
                                <button className="btn-secondary" onClick={handleBuyNow}>
                                    Mua ngay
                                </button>
                            </div>

                            {remaining > 1 && selectedQuantity >= remaining && (
                                <p className="stock-note">Đã chọn tối đa số lượng còn lại ({remaining} bức).</p>
                            )}
                        </>
                    )}

                    {/* Thông báo "đã thêm" chỉ hiện khi còn tiếp tục thêm được; khi đã đủ số lượng thì ghi chú bên trên đã nói rõ */}
                    {addedCount > 0 && !reachedLimit && (
                        <p className="added-msg">
                            <i className="bi bi-check-circle-fill"></i> Đã thêm {addedCount} bức "{painting.title}" vào giỏ hàng!
                        </p>
                    )}
                </div>
            </div>

            {/* Khu vực đánh giá tranh */}
            <PaintingReviews paintingId={painting.id} paintingTitle={painting.title} />

            {/* Tranh cùng danh mục (tự gọi API riêng) */}
            <RelatedPaintings category={painting.category} excludeId={painting.id} />
        </main>
    );
}
