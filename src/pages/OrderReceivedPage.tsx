import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Order } from '../types/order';
import CheckoutSteps from '../components/CheckoutSteps';

export default function OrderReceivedPage() {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    const stateOrder = (location.state as { order?: Order } | null)?.order;
    const [order, setOrder] = useState<Order | null>(stateOrder ?? null);
    const [loading, setLoading] = useState(!stateOrder);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (stateOrder || !id) return;
        let cancelled = false;
        api.get<Order>(`/orders/${id}`)
            .then((res) => {
                if (!cancelled) setOrder(res.data);
            })
            .catch(() => {
                if (!cancelled) setError('Không tìm thấy thông tin đơn hàng.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id, stateOrder]);

    if (loading) {
        return (
            <main className="container main-content empty-state">
                <CheckoutSteps currentStep={3} />
                <p>Đang tải thông tin đơn hàng...</p>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="container main-content empty-state">
                <CheckoutSteps currentStep={3} />
                <p style={{ marginBottom: 16 }}>{error ?? 'Không tìm thấy đơn hàng.'}</p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    Tiếp tục xem tranh
                </button>
            </main>
        );
    }

    return (
        <main className="container main-content">
            <CheckoutSteps currentStep={3} />

            <div className="order-received-layout">
                {/* Cột trái: Chi tiết đơn hàng & Địa chỉ thanh toán */}
                <div>
                    <h2 className="checkout-heading">Chi tiết đơn hàng</h2>

                    <div className="review-table">
                        <div className="review-row review-head">
                            <span>SẢN PHẨM</span>
                            <span>TỔNG</span>
                        </div>

                        {order.items.map((item) => (
                            <div key={item.paintingId} className="review-row">
                                <span>
                                    {item.title} <strong>× {item.quantity}</strong>
                                </span>
                                <span className="review-price">
                                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                </span>
                            </div>
                        ))}

                        {/*<div className="review-row">*/}
                        {/*    <span><strong>Tổng số phụ:</strong></span>*/}
                        {/*    <span className="review-price">{order.totalAmount.toLocaleString('vi-VN')}đ</span>*/}
                        {/*</div>*/}

                        {order.voucherCode && (
                            <div className="review-row">
                                <span><strong>Giảm giá ({order.voucherCode}):</strong></span>
                                <span className="discount-text">-{(order.discountAmount ?? 0).toLocaleString('vi-VN')}đ</span>
                            </div>
                        )}

                        <div className="review-row">
                            <span><strong>Tổng cộng:</strong></span>
                            <span className="review-price">{order.totalAmount.toLocaleString('vi-VN')}đ</span>
                        </div>

                        <div className="review-row">
                            <span><strong>Phương thức thanh toán:</strong></span>
                            <span>{order.paymentMethod ?? 'Chuyển khoản qua ngân hàng'}</span>
                        </div>

                        {order.note && (
                            <div className="review-row">
                                <span><strong>Ghi chú:</strong></span>
                                <span>{order.note}</span>
                            </div>
                        )}
                    </div>

                    <h2 className="checkout-heading" style={{ marginTop: 32 }}>Địa chỉ thanh toán</h2>
                    <div className="billing-address-card">
                        <p><strong>{order.customerName}</strong></p>
                        <p>{order.address}</p>
                        <p>{order.phone}</p>
                        {order.email && <p>{order.email}</p>}
                    </div>
                </div>

                {/* Cột phải: Khung xác nhận đơn hàng đã được nhận */}
                <div>
                    <div className="order-success-card">
                        <p className="order-success-title">
                            Cảm ơn bạn. Đơn hàng của bạn đã được nhận.
                        </p>
                        <ul className="order-meta-list">
                            <li>
                                Mã đơn hàng: <strong>#{order.id}</strong>
                            </li>
                            <li>
                                Ngày: <strong>{new Date(order.createdAt).toLocaleDateString('vi-VN', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric',
                            })}</strong>
                            </li>
                            <li>
                                Tổng cộng: <strong className="review-price">{order.totalAmount.toLocaleString('vi-VN')}đ</strong>
                            </li>
                            <li>
                                Phương thức thanh toán: <strong>{order.paymentMethod ?? 'Chuyển khoản qua ngân hàng'}</strong>
                            </li>
                        </ul>
                    </div>

                    <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
                        <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                            Tiếp tục xem tranh
                        </button>
                        <button className="btn-secondary" onClick={() => navigate('/don-hang')}>
                            Xem đơn hàng đã đặt
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}