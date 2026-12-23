import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAxios } from '../hooks/useAxios';
import type { Voucher } from '../types/voucher';
import { describeVoucher, formatPrice } from '../utils/price';

// Nút "Khuyến mãi" trên header: bấm vào thì xổ danh sách voucher bên dưới
export default function PromoMenu() {
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState('');
    const ref = useRef<HTMLDivElement>(null);
    const { data, loading, error, refetch } = useAxios<Voucher[]>('/vouchers');

    // Chỉ hiện mã công khai, đang bật và còn hạn
    const vouchers = (data ?? []).filter(
        (v) => v.public && v.active && new Date(v.expiresAt).getTime() >= Date.now()
    );

    // Đóng khi bấm ra ngoài hoặc nhấn Escape
    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(code);
        } catch {
            window.alert(`Không sao chép được. Mã của bạn là: ${code}`);
        }
    };

    return (
        <div className="promo-menu" ref={ref}>
            <button
                type="button"
                className="btn-outline"
                aria-label="Khuyến mãi"
                aria-expanded={open}
                onClick={() => {
                    if (!open && error) refetch();
                    setOpen((value) => !value);
                }}
            >
                <i className="bi bi-gift"></i>
                <span className="btn-label">Khuyến mãi</span>
            </button>

            {open && (
                <div className="promo-dropdown">
                    {loading && <p>Đang tải mã...</p>}
                    {!loading && error && <p>{error}</p>}
                    {!loading && !error && vouchers.length === 0 && <p>Hiện chưa có mã giảm giá.</p>}

                    {vouchers.map((v) => (
                        <div key={v.id} className="promo-item">
                            <div>
                                <strong>{v.code}</strong>
                                <p className="voucher-value">{describeVoucher(v)}</p>
                                <p className="voucher-meta">
                                    {v.minOrder > 0 ? `Đơn từ ${formatPrice(v.minOrder)}` : 'Mọi đơn hàng'} · HSD{' '}
                                    {new Date(v.expiresAt).toLocaleDateString('vi-VN')}
                                </p>
                            </div>
                            <button type="button" className="btn-secondary" onClick={() => copyCode(v.code)}>
                                {copied === v.code ? 'Đã chép' : 'Sao chép'}
                            </button>
                        </div>
                    ))}

                    <Link to="/khuyen-mai" className="promo-all" onClick={() => setOpen(false)}>
                        Xem tranh đang giảm giá →
                    </Link>
                </div>
            )}
        </div>
    );
}
