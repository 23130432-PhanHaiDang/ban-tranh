import { Link, useNavigate } from 'react-router-dom';
import { useAxios } from '../hooks/useAxios';
import PaintingCard from '../components/PaintingCard';
import type { Painting } from '../types/painting';

// Bức tranh dùng làm ảnh nền banner (chọn bức có ảnh nét và ngang)
const HERO_PAINTING_ID = 3;

// Số tranh mỗi khu vực trên trang chủ (8 = 2 hàng x 4 cột)
const HOME_LIMIT = 8;
// Tranh nổi bật: các tác phẩm giá trị cao nhất
const FEATURED_PARAMS = { _sort: 'price', _order: 'desc', _limit: HOME_LIMIT };
// Tranh mới nhất: các tác phẩm có id lớn nhất (thêm vào sau cùng)
const NEWEST_PARAMS = { _sort: 'id', _order: 'desc', _limit: HOME_LIMIT };

// Tranh đang khuyến mãi: mức giảm cao nhất đứng đầu
const SALE_PARAMS = { discountPercent_gte: 1, _sort: 'discountPercent', _order: 'desc', _limit: 4 };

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
                        <PaintingCard key={item.id} painting={item} showAddToCart />
                    ))}
                </div>
            )}
        </section>
    );
}

export default function HomePage() {
    const navigate = useNavigate();
    // Không tải được (lỗi mạng, tranh bị xóa) thì banner tự về nền đen trơn
    const { data: heroPainting } = useAxios<Painting>(`/paintings/${HERO_PAINTING_ID}`);

    return (
        <main className="container main-content">
            {/* 1. Hero Banner */}
            <section
                className="hero-banner"
                style={
                    heroPainting?.image
                        ? {
                              backgroundImage: `linear-gradient(rgba(17, 24, 39, 0.62), rgba(17, 24, 39, 0.62)), url("${heroPainting.image}")`,
                          }
                        : undefined
                }
            >
                <h1>Nghệ thuật cho không gian của bạn</h1>
                <p>Tranh nghệ thuật chọn lọc từ các họa sĩ Việt Nam.</p>
                <div className="hero-actions">
                    <button className="hero-btn" onClick={() => navigate('/tat-ca')}>
                        Khám phá ngay
                    </button>
                    <button className="hero-btn hero-btn-outline" onClick={() => navigate('/tat-ca?sort=newest')}>
                        Xem tranh mới
                    </button>
                </div>

                {heroPainting?.image && (
                    <Link to={`/tranh/${heroPainting.id}`} className="hero-credit">
                        Trên nền: “{heroPainting.title}” · {heroPainting.artist}
                    </Link>
                )}
            </section>

            {/* Đang khuyến mãi */}
            <PaintingSection title="Đang khuyến mãi" params={SALE_PARAMS} viewAllTo="/khuyen-mai" />

            {/* 2. Tranh nổi bật */}
            <PaintingSection
                title="Tranh nổi bật"
                params={FEATURED_PARAMS}
                viewAllTo="/tat-ca?sort=price-desc"
            />

            {/* 3. Tranh mới nhất */}
            <PaintingSection
                title="Tranh mới nhất"
                params={NEWEST_PARAMS}
                viewAllTo="/tat-ca?sort=newest"
            />
        </main>
    );
}
