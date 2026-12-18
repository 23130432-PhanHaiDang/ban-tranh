import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
<<<<<<< HEAD
import { useDispatch } from 'react-redux';
import { addToCart } from '../Store/slice/cartSlice';
import { useAxios } from '../hooks/useAxios';
import type { Painting } from '../types/painting';
=======
import { paintings } from '../data/paintings';
import { useDispatch } from 'react-redux';
import { addToCart } from '../Store/slice/cartSlice';
>>>>>>> origin/main

export default function PaintingDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [quantity, setQuantity] = useState(1);
    const [addedMessage, setAddedMessage] = useState(false);

    const dispatch = useDispatch();

<<<<<<< HEAD
    // Lấy dữ liệu từ json-server (1 lần gọi, dùng cho cả tranh chính và tranh liên quan)
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');
    const paintings = data ?? [];

    // Tìm bức tranh theo id trên đường dẫn
    const painting = paintings.find((item) => item.id === Number(id));

=======
    // Tìm bức tranh theo id trên đường dẫn
    const painting = paintings.find((item) => item.id === Number(id));


>>>>>>> origin/main
    // Khi bấm sang tranh liên quan khác, tự động cuộn lên đầu và reset số lượng
    useEffect(() => {
        window.scrollTo(0, 0);
        setQuantity(1);
        setAddedMessage(false);
    }, [id]);

<<<<<<< HEAD
    if (loading) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải thông tin tranh...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container main-content empty-state">
                <p>{error}</p>
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                    Thử lại
                </button>
            </main>
        );
    }

=======
>>>>>>> origin/main
    // Nếu nhập id không tồn tại
    if (!painting) {
        return (
            <main className="container main-content empty-state">
                <h2>Không tìm thấy bức tranh này!</h2>
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/tat-ca')}>
                    Quay lại Tất cả tranh
                </button>
            </main>
        );
    }

    // Lọc ra tối đa 4 bức tranh cùng danh mục để gợi ý bên dưới
    const relatedPaintings = paintings
        .filter((item) => item.category === painting.category && item.id !== painting.id)
        .slice(0, 4);

    const handleAddToCart = () => {
<<<<<<< HEAD
=======
        if (!painting) return;
>>>>>>> origin/main
        dispatch(
            addToCart({
                id: painting.id,
                title: painting.title,
                price: painting.price,
                image: painting.image,
                artist: painting.artist,
                quantity,
            })
        );
        setAddedMessage(true);
        setTimeout(() => setAddedMessage(false), 2500);
    };

    return (
        <main className="container main-content">
            {/* Nút quay lại */}
            <button className="back-btn" onClick={() => navigate(-1)}>
                ← Quay lại
            </button>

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
                    <p className="detail-price">{painting.price.toLocaleString('vi-VN')}đ</p>

                    <div className="detail-specs">
                        <p><strong>Họa sĩ:</strong> {painting.artist}</p>
                        <p><strong>Kích thước:</strong> {painting.size}</p>
                        <p><strong>Chất liệu:</strong> Sơn dầu trên vải toan (Canvas)</p>
                        <p><strong>Tình trạng:</strong> Tác phẩm độc bản, còn hàng</p>
                    </div>

                    <p className="detail-desc">
                        Tác phẩm "{painting.title}" được sáng tác thủ công bởi họa sĩ {painting.artist},
                        phù hợp treo trang trí phòng khách, phòng làm việc hoặc làm quà tặng nghệ thuật sang trọng.
                    </p>

                    {/* Chọn số lượng & Nút thêm giỏ hàng */}
                    <div className="detail-actions">
                        <div className="quantity-box">
                            <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>-</button>
                            <span>{quantity}</span>
                            <button onClick={() => setQuantity((q) => q + 1)}>+</button>
                        </div>

                        <button className="btn-primary" onClick={handleAddToCart}>
                            🛒 Thêm vào giỏ hàng
                        </button>
                    </div>

                    {addedMessage && (
                        <p className="added-msg">
                            ✓ Đã thêm {quantity} bức "{painting.title}" vào giỏ hàng!
                        </p>
                    )}
                </div>
            </div>

            {/* Tranh cùng danh mục */}
            {relatedPaintings.length > 0 && (
                <section className="section" style={{ marginTop: 60 }}>
                    <h2 className="section-title">Tranh cùng thể loại</h2>
                    <div className="painting-grid">
                        {relatedPaintings.map((item) => (
                            <div
                                key={item.id}
                                className="painting-card"
                                onClick={() => navigate(`/tranh/${item.id}`)}
                            >
                                <img src={item.image} alt={item.title} />
                                <div className="painting-info">
                                    <h3>{item.title}</h3>
                                    <p className="painting-price">{item.price.toLocaleString('vi-VN')}đ</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/main
