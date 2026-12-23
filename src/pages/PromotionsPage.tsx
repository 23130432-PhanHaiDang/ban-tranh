import { useState } from 'react';
import PaintingCard from '../components/PaintingCard';
import { useAxios } from '../hooks/useAxios';
import type { Painting } from '../types/painting';
import type { Voucher } from '../types/voucher';
import { describeVoucher, formatPrice, getDiscountPercent } from '../utils/price';

export default function PromotionsPage() {
    const paintingsQuery = useAxios<Painting[]>('/paintings');
    const vouchersQuery = useAxios<Voucher[]>('/vouchers');
    const [copied, setCopied] = useState('');

    // Tranh đang giảm, mức giảm cao nhất đứng đầu
    const paintings = (paintingsQuery.data ?? [])
        .filter((p) => getDiscountPercent(p) > 0)
        .sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));

    // Chỉ hiện mã công khai, đang bật và còn hạn
    const vouchers = (vouchersQuery.data ?? []).filter(
        (v) => v.public && v.active && new Date(v.expiresAt).getTime() >= Date.now()
    );

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(code);
        } catch {
            window.alert(`Không sao chép được. Mã của bạn là: ${code}`);
        }
    };

    return (
        <main className="container main-content">
            <h1 className="page-title" style={{ marginBottom: 20 }}>Khuyến mãi</h1>

            <section className="section">
                <h2 className="section-title">Tranh đang giảm giá</h2>

                {paintingsQuery.loading && <p>Đang tải tranh...</p>}

                {paintingsQuery.error && (
                    <div className="empty-state">
                        <p>{paintingsQuery.error}</p>
                        <button className="btn-primary" style={{ marginTop: 16 }} onClick={paintingsQuery.refetch}>
                            Thử lại
                        </button>
                    </div>
                )}

                {!paintingsQuery.loading && !paintingsQuery.error && paintings.length === 0 && (
                    <div className="empty-state">
                        <p>Hiện chưa có tranh nào đang giảm giá.</p>
                    </div>
                )}

                {paintings.length > 0 && (
                    <div className="painting-grid">
                        {paintings.map((item) => (
                            <PaintingCard key={item.id} painting={item} showAddToCart />
                        ))}
                    </div>
                )}
            </section>

            {vouchers.length > 0 && (
                <section className="section">
                    <h2 className="section-title">Mã giảm giá</h2>
                    <div className="voucher-grid">
                        {vouchers.map((v) => (
                            <div key={v.id} className="voucher-card">
                                <strong className="voucher-code">{v.code}</strong>
                                <p className="voucher-value">{describeVoucher(v)}</p>
                                <p>{v.description}</p>
                                <p className="voucher-meta">
                                    {v.minOrder > 0 ? `Đơn từ ${formatPrice(v.minOrder)}` : 'Mọi đơn hàng'} · HSD{' '}
                                    {new Date(v.expiresAt).toLocaleDateString('vi-VN')}
                                </p>
                                <button type="button" className="btn-secondary" onClick={() => copyCode(v.code)}>
                                    {copied === v.code ? 'Đã sao chép' : 'Sao chép mã'}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}
