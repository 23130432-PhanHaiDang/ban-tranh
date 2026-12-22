import { useAxios } from '../hooks/useAxios';
import PaintingCard from './PaintingCard';
import type { Painting } from '../types/painting';

interface RelatedPaintingsProps {
    category: string;
    excludeId: number;
}

// Gợi ý tối đa 4 bức tranh cùng thể loại (trừ bức đang xem).
// Lọc và giới hạn ngay trên server nên không phải tải cả danh sách tranh.
export default function RelatedPaintings({ category, excludeId }: RelatedPaintingsProps) {
    const { data } = useAxios<Painting[]>('/paintings', {
        category,
        id_ne: excludeId,
        _limit: 4,
    });

    // Đang tải, lỗi hoặc không có tranh liên quan thì ẩn mục này, không làm hỏng trang chính
    if (!data || data.length === 0) return null;

    return (
        <section className="section" style={{ marginTop: 60 }}>
            <h2 className="section-title">Tranh cùng thể loại</h2>
            <div className="painting-grid">
                {data.map((item) => (
                    <PaintingCard key={item.id} painting={item} showAddToCart />
                ))}
            </div>
        </section>
    );
}
