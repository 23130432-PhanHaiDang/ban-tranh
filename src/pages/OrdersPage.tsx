import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../api/client';
import {useSelector} from 'react-redux';
import type {RootState} from '../Store';
import {useAxios} from '../hooks/useAxios';
import type {Order, OrderStatus} from '../types/order';
import type {Painting} from '../types/painting';

const STATUS_CLASS: Record<OrderStatus, string> = {
    'Chờ xác nhận': 'status-pending',
    'Đang giao': 'status-shipping',
    'Hoàn thành': 'status-done',
    'Đã hủy': 'status-cancelled',
};

export default function OrdersPage() {
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    // Chỉ lấy đơn hàng của người đang đăng nhập
    const {data, loading, error, refetch} = useAxios<Order[]>(`/orders?userId=${user?.id}`);

    // Lấy ảnh tranh theo id (đơn hàng không lưu ảnh)
    const {data: paintings} = useAxios<Painting[]>('/paintings');
    const images = new Map((paintings ?? []).map((p) => [p.id, p.image]));

    // Đơn mới nhất hiển thị trước
    // Đơn đã hủy vẫn hiển thị cho đến khi người dùng bấm xóa
    const orders = [...(data ?? [])]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Đơn đang được hủy hoặc xóa (để khóa nút)
    const [busyId, setBusyId] = useState<Order['id'] | null>(null);

    const handleCancel = async (id: Order['id']) => {
        if (!window.confirm(`Hủy đơn #${id}?`)) return;
        setBusyId(id);
        try {
            await api.patch(`/orders/${id}`, {status: 'Đã hủy'});
            refetch();
        } catch {
            window.alert('Không thể hủy đơn. Vui lòng thử lại.');
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id: Order['id']) => {
        if (!window.confirm(`Xóa đơn #${id}? Đơn sẽ không khôi phục được.`)) return;
        setBusyId(id);
        try {
            await api.delete(`/orders/${id}`);
            refetch();
        } catch {
            window.alert('Không thể xóa đơn. Vui lòng thử lại.');
        } finally {
            setBusyId(null);
        }
    };

    // Chỉ hiện màn hình chờ ở lần tải đầu, tránh nháy trang sau khi hủy/xóa
    if (loading && !data) {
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
                            <div className="order-title">
                                <strong>Đơn #{order.id}</strong>
                                <span className={`order-status ${STATUS_CLASS[order.status ?? 'Chờ xác nhận']}`}>
                                    {order.status ?? 'Chờ xác nhận'}
                                </span>
                            </div>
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

                        {order.voucherCode && (
                            <p>
                                <strong>Mã giảm giá:</strong> {order.voucherCode} (-
                                {(order.discountAmount ?? 0).toLocaleString('vi-VN')}đ)
                            </p>
                        )}

                        <ul className="order-items">
                            {order.items.map((item) => (
                                <li key={item.paintingId} onClick={() => navigate(`/tranh/${item.paintingId}`)}>
                                    {images.has(item.paintingId) && (
                                        <img src={images.get(item.paintingId)} alt={item.title} />
                                    )}
                                    <span className="order-item-title">
                                        {item.title} × {item.quantity}
                                    </span>
                                    <span>{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                                </li>
                            ))}
                        </ul>

                        <div className="order-footer">
                            {/* Chỉ hủy được khi đơn còn chờ xác nhận */}
                            {(order.status ?? 'Chờ xác nhận') === 'Chờ xác nhận' && (
                                <button
                                    type="button"
                                    className="remove-btn"
                                    disabled={busyId === order.id}
                                    onClick={() => handleCancel(order.id)}
                                >
                                    {busyId === order.id ? 'Đang hủy...' : 'Hủy đơn'}
                                </button>
                            )}

                            {/* Đơn đã hủy thì có thể xóa hẳn */}
                            {order.status === 'Đã hủy' && (
                                <button
                                    type="button"
                                    className="remove-btn"
                                    disabled={busyId === order.id}
                                    onClick={() => handleDelete(order.id)}
                                >
                                    {busyId === order.id ? 'Đang xóa...' : 'Xóa đơn'}
                                </button>
                            )}

                            <p className="order-total">
                                Tổng cộng: <span>{order.totalAmount.toLocaleString('vi-VN')}đ</span>
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </main>
    );
}
