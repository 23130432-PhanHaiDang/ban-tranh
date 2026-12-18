import { useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { useAxios } from '../hooks/useAxios';
import type { Painting } from '../types/painting';
=======
>>>>>>> origin/main

const categories = [
    { name: 'Phong cảnh', path: '/phong-canh' },
    { name: 'Chân dung', path: '/chan-dung' },
    { name: 'Trừu tượng', path: '/truu-tuong' },
    { name: 'Tĩnh vật', path: '/tinh-vat' },
];

<<<<<<< HEAD
export default function HomePage() {
    const navigate = useNavigate();

    // Tranh nổi bật: lấy 4 bức đầu tiên từ json-server
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');
    const featuredPaintings = (data ?? []).slice(0, 4);

=======
// Dữ liệu mẫu tạm thời (sau này bạn lấy từ API hoặc Store)
const featuredPaintings = [
    {
        id: 1,
        title: 'Biển xanh và cát vàng',
        price: '1.500.000đ',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500'
    },
    {
        id: 2,
        title: 'Hoa anh đào mùa xuân',
        price: '1.200.000đ',
        image: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500'
    },
    {
        id: 3,
        title: 'Sương mù đồng cỏ',
        price: '2.000.000đ',
        image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=500'
    },
    {
        id: 4,
        title: 'Phố chiều hoàng hôn',
        price: '1.800.000đ',
        image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=500'
    },
];

export default function HomePage() {
    const navigate = useNavigate();
>>>>>>> origin/main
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
<<<<<<< HEAD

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
=======
                <div className="painting-grid">
                    {featuredPaintings.map((item) => (
                        <div key={item.id} className="painting-card" onClick={() => navigate(`/tranh/${item.id}`)}>
                            <img src={item.image} alt={item.title}/>
                            <div className="painting-info">
                                <h3>{item.title}</h3>
                                <p>{item.price}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
>>>>>>> origin/main
