import {useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
<<<<<<< HEAD
import {useAxios} from '../hooks/useAxios';
import type {Painting} from '../types/painting';
=======
import {paintings} from '../data/paintings';
>>>>>>> origin/main

interface PaintingsPageProps {
    category?: string;
    title?: string;
}

export default function PaintingsPage({category, title = 'Tất cả tranh'}: PaintingsPageProps) {
    const navigate = useNavigate();
    const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
    const [searchParams, setSearchParams] = useSearchParams();

<<<<<<< HEAD
    // Lấy dữ liệu từ json-server
    const {data, loading, error, refetch} = useAxios<Painting[]>('/paintings');
    const paintings = data ?? [];

=======
>>>>>>> origin/main
    // Lấy từ khóa ?search=... trên thanh địa chỉ (nếu có)
    const searchQuery = searchParams.get('search') || '';

    // 1. Lọc theo danh mục và từ khóa tìm kiếm
    const filteredPaintings = paintings.filter((item) => {
        const matchCategory = category ? item.category === category : true;
        const matchSearch =
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.artist.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
    });

    // 2. Sắp xếp theo giá
    const sortedPaintings = [...filteredPaintings].sort((a, b) => {
        if (sortOrder === 'asc') return a.price - b.price;
        if (sortOrder === 'desc') return b.price - a.price;
        return 0;
    });

<<<<<<< HEAD
    if (loading) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải tranh...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container main-content empty-state">
                <p>{error}</p>
                <button className="btn-primary" style={{marginTop: 16}} onClick={refetch}>
                    Thử lại
                </button>
            </main>
        );
    }

=======
>>>>>>> origin/main
    return (
        <main className="container main-content">
            {/* Tiêu đề trang + Bộ lọc sắp xếp */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">{title}</h1>
                    <p className="page-subtitle">
                        Tìm thấy <strong>{sortedPaintings.length}</strong> bức tranh
                        {searchQuery && (
                            <>
                                {' '}cho từ khóa "<strong>{searchQuery}</strong>"{' '}
                                <button className="clear-search" onClick={() => setSearchParams({})}>
                                    (Xóa tìm kiếm)
                                </button>
                            </>
                        )}
                    </p>
                </div>

                <select
                    className="sort-select"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as 'default' | 'asc' | 'desc')}
                >
                    <option value="default">Sắp xếp: Mặc định</option>
                    <option value="asc">Giá: Thấp đến cao</option>
                    <option value="desc">Giá: Cao đến thấp</option>
                </select>
            </div>

            {/* Lưới hiển thị tranh */}
            {sortedPaintings.length === 0 ? (
                <div className="empty-state">
                    <p>Không tìm thấy bức tranh nào phù hợp.</p>
                </div>
            ) : (
                <div className="painting-grid">
                    {sortedPaintings.map((item) => (
                        <div key={item.id} className="painting-card" onClick={() => navigate(`/tranh/${item.id}`)}>
                            <img src={item.image} alt={item.title}/>
                            <div className="painting-info">
                                <span className="painting-category">{item.categoryName}</span>
                                <h3>{item.title}</h3>
                                <p className="painting-artist">Họa sĩ: {item.artist}</p>
                                <p className="painting-price">{item.price.toLocaleString('vi-VN')}đ</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/main
