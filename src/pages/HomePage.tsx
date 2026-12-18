import { useNavigate } from 'react-router-dom';
import { useAxios } from '../hooks/useAxios';
import type { Painting } from '../types/painting';

const categories = [
    { name: 'Phong cảnh', path: '/phong-canh' },
    { name: 'Chân dung', path: '/chan-dung' },
    { name: 'Trừu tượng', path: '/truu-tuong' },
    { name: 'Tĩnh vật', path: '/tinh-vat' },
];

export default function HomePage() {
    const navigate = useNavigate();

    // Tranh nổi bật: lấy 4 bức đầu tiên từ json-server
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');
    const featuredPaintings = (data ?? []).slice(0, 4);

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
            <section className="section">
                <h2 className="section-title">Tranh nổi bật</h2>

                {loading && <p>Đang tải tranh...</p>}

                {error && (
                    <div className="empty-state">
                        <p>{error}</p>
                        <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                            Thử lại
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <div className="painting-grid">
                        {featuredPaintings.map((item) => (
                            <div key={item.id} className="painting-card" onClick={() => navigate(`/tranh/${item.id}`)}>
                                <img src={item.image} alt={item.title}/>
                                <div className="painting-info">
                                    <h3>{item.title}</h3>
                                    <p>{item.price.toLocaleString('vi-VN')}đ</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
