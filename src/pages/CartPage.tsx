import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../Store';
import { clearCart, removeFromCart, updateQuantity } from '../Store/slice/cartSlice';
<<<<<<< HEAD
import { api } from '../api/client';
import type { NewOrder, Order } from '../types/order';
=======
>>>>>>> origin/main

export default function CartPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cartItems = useSelector((state: RootState) => state.cart.items);

    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [orderSuccess, setOrderSuccess] = useState(false);
<<<<<<< HEAD
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = async (e: FormEvent) => {
=======

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = (e: FormEvent) => {
>>>>>>> origin/main
        e.preventDefault();
        if (!customerName.trim() || !phone.trim() || !address.trim()) {
            alert('Vui lòng điền đầy đủ thông tin giao hàng!');
            return;
        }
<<<<<<< HEAD

        const newOrder: NewOrder = {
            customerName: customerName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            items: cartItems.map((item) => ({
                paintingId: item.id,
                title: item.title,
                price: item.price,
                quantity: item.quantity,
            })),
            totalAmount,
            createdAt: new Date().toISOString(),
        };

        setSubmitting(true);
        setSubmitError(null);
        try {
            // Lưu đơn hàng vào db.json qua json-server
            await api.post<Order>('/orders', newOrder);
            dispatch(clearCart());
            setOrderSuccess(true);
        } catch {
            setSubmitError('Không thể gửi đơn hàng. Hãy kiểm tra json-server đang chạy rồi thử lại.');
        } finally {
            setSubmitting(false);
        }
=======
        dispatch(clearCart());
        setOrderSuccess(true);
>>>>>>> origin/main
    };

    // Màn hình khi đặt hàng thành công
    if (orderSuccess) {
        return (
            <main className="container main-content empty-state">
                <h2 style={{ color: '#059669', marginBottom: 8 }}>✓ Đặt hàng thành công!</h2>
                <p style={{ marginBottom: 20 }}>
                    Cảm ơn <strong>{customerName}</strong> đã ủng hộ Tranh Việt. Chúng tôi sẽ liên hệ sớm nhất!
                </p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    Tiếp tục xem tranh
                </button>
            </main>
        );
    }

    // Màn hình khi giỏ hàng trống
    if (cartItems.length === 0) {
        return (
            <main className="container main-content empty-state">
                <h2 style={{ marginBottom: 8 }}>Giỏ hàng của bạn đang trống</h2>
                <p style={{ marginBottom: 20 }}>Hãy chọn cho mình một bức tranh ưng ý nhé.</p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    Khám phá ngay
                </button>
            </main>
        );
    }

    return (
        <main className="container main-content">
            <h1 className="page-title" style={{ marginBottom: 24 }}>Giỏ hàng của bạn</h1>

            <div className="cart-layout">
                {/* Cột trái: Danh sách tranh trong giỏ */}
                <div className="cart-list">
                    {cartItems.map((item) => (
                        <div key={item.id} className="cart-item">
                            <img
                                src={item.image}
                                alt={item.title}
                                onClick={() => navigate(`/tranh/${item.id}`)}
                            />
                            <div className="cart-item-info">
                                <h3 onClick={() => navigate(`/tranh/${item.id}`)}>{item.title}</h3>
                                <p className="painting-artist">Họa sĩ: {item.artist}</p>
                                <p className="painting-price">{item.price.toLocaleString('vi-VN')}đ</p>
                            </div>

                            <div className="quantity-box">
                                <button onClick={() => dispatch(updateQuantity({ id: item.id, amount: -1 }))}>-</button>
                                <span>{item.quantity}</span>
                                <button onClick={() => dispatch(updateQuantity({ id: item.id, amount: 1 }))}>+</button>
                            </div>

                            <div className="cart-item-subtotal">
                                {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                            </div>

                            <button className="remove-btn" onClick={() => dispatch(removeFromCart(item.id))}>
                                Xóa
                            </button>
                        </div>
                    ))}
                </div>

                {/* Cột phải: Tổng tiền & Form đặt hàng */}
                <form className="cart-summary" onSubmit={handleCheckout}>
                    <h3>Thông tin đặt hàng</h3>

                    <div className="summary-row">
                        <span>Tạm tính:</span>
                        <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                    </div>
                    <div className="summary-row">
                        <span>Phí vận chuyển:</span>
                        <span>Miễn phí</span>
                    </div>
                    <div className="summary-total">
                        <span>Tổng cộng:</span>
                        <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                    </div>

                    <div className="checkout-form">
                        <input
                            type="text"
                            placeholder="Họ và tên *"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                        />
                        <input
                            type="tel"
                            placeholder="Số điện thoại *"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                        <textarea
                            placeholder="Địa chỉ nhận hàng *"
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
<<<<<<< HEAD
                        {submitError && <p style={{ color: '#dc2626', fontSize: 14 }}>{submitError}</p>}
                        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={submitting}>
                            {submitting ? 'Đang gửi đơn...' : 'Đặt hàng ngay'}
=======
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                            Đặt hàng ngay
>>>>>>> origin/main
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}