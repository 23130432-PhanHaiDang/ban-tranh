import { Link } from 'react-router-dom';
import PaintingCard from '../components/PaintingCard';
import { useAxios } from '../hooks/useAxios';
import { useFavorites } from '../hooks/useFavorites';
import type { Painting } from '../types/painting';

export default function FavoritesPage() {
    const { ids } = useFavorites();
    // Lấy dữ liệu mới từ server để giá và tồn kho luôn đúng
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');

    // Giữ đúng thứ tự: tranh vừa thích đứng đầu
    const paintings = ids
        .map((id) => data?.find((p) => p.id === id))
        .filter((p): p is Painting => p !== undefined);

    return (
        <main className="container main-content">
            <div className="page-header">
                <h1 className="page-title">Tranh yêu thích</h1>
            </div>

            {loading && <p>Đang tải tranh...</p>}

            {!loading && error && (
                <div className="empty-state">
                    <p>{error}</p>
                    <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                        Thử lại
                    </button>
                </div>
            )}

            {!loading && !error && paintings.length === 0 && (
                <div className="empty-state">
                    <p>Bạn chưa yêu thích bức tranh nào.</p>
                    <Link to="/tat-ca" className="view-all">
                        Xem tất cả tranh →
                    </Link>
                </div>
            )}

            {!loading && !error && paintings.length > 0 && (
                <div className="painting-grid">
                    {paintings.map((item) => (
                        <PaintingCard key={item.id} painting={item} showAddToCart />
                    ))}
                </div>
            )}
        </main>
    );
}
