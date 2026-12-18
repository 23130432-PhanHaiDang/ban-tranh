const categories = ['Phong cảnh', 'Chân dung', 'Trừu tượng', 'Tĩnh vật'];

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
    return (
        <main className="container main-content">
            {/* 1. Hero Banner */}
            <section className="hero-banner">
                <h1>Nghệ thuật cho không gian của bạn</h1>
                <p>Những bức tranh độc bản từ các họa sĩ Việt Nam.</p>
                <button className="hero-btn">Khám phá ngay</button>
            </section>

            {/* 2. Danh mục tranh */}
            <section className="section">
                <h2 className="section-title">Danh mục tranh</h2>
                <div className="category-grid">
                    {categories.map((cat) => (
                        <div key={cat} className="category-card">
                            {cat}
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. Tranh nổi bật */}
            <section className="section">
                <h2 className="section-title">Tranh nổi bật</h2>
                <div className="painting-grid">
                    {featuredPaintings.map((item) => (
                        <div key={item.id} className="painting-card">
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