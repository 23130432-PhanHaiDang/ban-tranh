import {useNavigate} from 'react-router-dom';
import {useSelector} from 'react-redux';
import type {RootState} from '../Store';
import {useAxios} from '../hooks/useAxios';
import type {Order} from '../types/order';

export default function OrdersPage() {
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    // Chỉ lấy đơn hàng của người đang đăng nhập
    const {data, loading, error, refetch} = useAxios<Order[]>(`/orders?userId=${user?.id}`);

    // Đơn mới nhất hiển thị trước
    const orders = [...(data ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (loading) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải đơn hàng...</p>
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

    if (orders.length === 0) {
        return (
            <main className="container main-content empty-state">
                <h2 style={{marginBottom: 8}}>Chưa có đơn hàng nào</h2>
                <p style={{marginBottom: 20}}>Các đơn bạn đặt sẽ hiển thị tại đây.</p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    Xem tranh
                </button>
            </main>
        );
    }

    return (
        <main className="container main-content">
            <h1 className="page-title" style={{marginBottom: 24}}>Đơn hàng đã đặt</h1>

            <div className="cart-list">
                {orders.map((order) => (
                    <div
                        key={order.id}
                        className="cart-item"
                        style={{flexDirection: 'column', alignItems: 'stretch', gap: 8}}
                    >
                        <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8}}>
                            <strong>Đơn #{order.id}</strong>
                            <span>{new Date(order.createdAt).toLocaleString('vi-VN')}</span>
                        </div>

                        <p><strong>Người nhận:</strong> {order.customerName} - {order.phone}</p>
                        <p><strong>Địa chỉ:</strong> {order.address}</p>
                        {order.paymentMethod && (
                            <p><strong>Thanh toán:</strong> {order.paymentMethod}</p>
                        )}
                        {order.note && (
                            <p><strong>Ghi chú:</strong> {order.note}</p>
                        )}

                        <ul style={{paddingLeft: 20}}>
                            {order.items.map((item) => (
                                <li key={item.paintingId}>
                                    <span
                                        style={{cursor: 'pointer'}}
                                        onClick={() => navigate(`/tranh/${item.paintingId}`)}
                                    >
                                        {item.title}
                                    </span>{' '}
                                    × {item.quantity} - {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                </li>
                            ))}
                        </ul>

                        <p className="painting-price">
                            Tổng cộng: {order.totalAmount.toLocaleString('vi-VN')}đ
                        </p>
                    </div>
                ))}
            </div>
        </main>
    );
}
