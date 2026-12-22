import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAxios } from '../hooks/useAxios';
import { useFavorites } from '../hooks/useFavorites';
import PaintingCard from '../components/PaintingCard';
import type { Painting } from '../types/painting';

export default function FavoritesPage() {
    const navigate = useNavigate();
    const { ids, clear } = useFavorites();
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');

    // Giữ đúng thứ tự: tranh mới thích hiện trước. Tranh đã bị xóa khỏi kho thì bỏ qua.
    const paintings = useMemo(() => {
        if (!data) return [];
        return ids
            .map((id) => data.find((p) => p.id === id))
            .filter((p): p is Painting => p !== undefined);
    }, [data, ids]);

    const handleClear = () => {
        if (window.confirm('Xóa toàn bộ tranh khỏi danh sách yêu thích?')) {
            clear();
        }
    };

    // Chưa thả tim bức nào
    if (ids.length === 0) {
        return (
            <main className="container main-content empty-state">
                <h2 style={{ marginBottom: 8 }}>Chưa có tranh yêu thích</h2>
                <p style={{ marginBottom: 20 }}>
                    Bấm vào biểu tượng trái tim trên bức tranh bạn thích để lưu lại ở đây.
                </p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    Khám phá tranh
                </button>
            </main>
        );
    }

    if (loading && !data) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải danh sách yêu thích...</p>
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

    return (
        <main className="container main-content">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Tranh yêu thích</h1>
                    <p className="page-subtitle">
                        Bạn đang lưu <strong>{paintings.length}</strong> bức tranh
                    </p>
                </div>
                <button type="button" className="remove-btn" onClick={handleClear}>
                    <i className="bi bi-trash"></i> Xóa tất cả
                </button>
            </div>

            <div className="painting-grid">
                {paintings.map((painting) => (
                    <PaintingCard key={painting.id} painting={painting} showAddToCart />
                ))}
            </div>
        </main>
    );
}
