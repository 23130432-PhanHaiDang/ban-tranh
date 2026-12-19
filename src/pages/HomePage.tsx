import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAxios } from '../hooks/useAxios';
import { addToCart } from '../Store/slice/cartSlice';
import type { Painting } from '../types/painting';

const categories = [
    { name: 'Phong cảnh', path: '/phong-canh' },
    { name: 'Chân dung', path: '/chan-dung' },
    { name: 'Trừu tượng', path: '/truu-tuong' },
    { name: 'Tĩnh vật', path: '/tinh-vat' },
];

// Tranh nổi bật: 4 tác phẩm giá trị cao nhất
const FEATURED_PARAMS = { _sort: 'price', _order: 'desc', _limit: 4 };
// Tranh mới nhất: 4 tác phẩm có id lớn nhất (thêm vào sau cùng)
const NEWEST_PARAMS = { _sort: 'id', _order: 'desc', _limit: 4 };

/* ---------- Thẻ tranh (có nút Thêm vào giỏ) ---------- */
function PaintingCard({ item }: { item: Painting }) {
    const dispatch = useDispatch();
    const [added, setAdded] = useState(false);
    const timerRef = useRef<number | undefined>(undefined);

    // Dọn timer khi thẻ bị gỡ khỏi màn hình
    useEffect(() => () => window.clearTimeout(timerRef.current), []);

    const handleAdd = () => {
        dispatch(
            addToCart({
                id: item.id,
                title: item.title,
                price: item.price,
                image: item.image,
                artist: item.artist,
                quantity: 1,
            })
        );
        setAdded(true);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setAdded(false), 1500);
    };

    return (
        <div className="painting-card home-card">
            <Link to={`/tranh/${item.id}`} className="home-card-link">
                <img src={item.image} alt={item.title} loading="lazy" />
                <div className="painting-info">
                    <span className="home-card-category">{item.categoryName}</span>
                    <h3>{item.title}</h3>
                    <span className="home-card-artist">Họa sĩ: {item.artist}</span>
                    <span className="home-card-size">{item.size}</span>
                    <p>{item.price.toLocaleString('vi-VN')}đ</p>
                </div>
            </Link>
            <div className="home-card-actions">
                <button
                    type="button"
                    className={`btn-add-cart ${added ? 'added' : ''}`}
                    onClick={handleAdd}
                >
                    {added ? (
                        <>
                            <i className="bi bi-check-lg"></i> Đã thêm
                        </>
                    ) : (
                        <>
                            <i className="bi bi-cart-plus"></i> Thêm vào giỏ
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

/* ---------- Một khu vực tranh: tiêu đề + "Xem tất cả" + lưới tranh ---------- */
interface PaintingSectionProps {
    title: string;
    params: Record<string, string | number>;
    viewAllTo?: string;
}

function PaintingSection({ title, params, viewAllTo = '/tat-ca' }: PaintingSectionProps) {
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings', params);
    const paintings = data ?? [];

    return (
        <section className="section">
            <div className="section-head">
                <h2 className="section-title">{title}</h2>
                <Link to={viewAllTo} className="view-all">
                    Xem tất cả →
                </Link>
            </div>

            {loading && <p>Đang tải tranh...</p>}

            {error && (
                <div className="empty-state">
                    <p>{error}</p>
                    <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                        Thử lại
                    </button>
                </div>
            )}

            {!loading && !error && paintings.length === 0 && (
                <div className="empty-state">
                    <p>Chưa có bức tranh nào.</p>
                </div>
            )}

            {!loading && !error && paintings.length > 0 && (
                <div className="painting-grid">
                    {paintings.map((item) => (
                        <PaintingCard key={item.id} item={item} />
                    ))}
                </div>
            )}
        </section>
    );
}

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <main className="container main-content">
            {/* 1. Hero Banner */}
            <section className="hero-banner">
                <h1>Nghệ thuật cho không gian của bạn</h1>
                <p>Những bức tranh độc bản từ các họa sĩ Việt Nam.</p>
                <button className="hero-btn" onClick={() => navigate('/tat-ca')}>Khám phá ngay</button>
            </section>

            {/* 2. Danh mục tranh */}
            <section className="section">
                <h2 className="section-title">Danh mục tranh</h2>
                <div className="category-grid">
                    {categories.map((cat) => (
                        <div
                            key={cat.path}
                            className="category-card"
                            onClick={() => navigate(cat.path)}
                        >
                            {cat.name}
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. Tranh nổi bật */}
            <PaintingSection title="Tranh nổi bật" params={FEATURED_PARAMS} />

            {/* 4. Tranh mới nhất */}
            <PaintingSection title="Tranh mới nhất" params={NEWEST_PARAMS} />
        </main>
    );
}
