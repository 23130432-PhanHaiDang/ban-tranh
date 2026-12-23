import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../Store';
import { removeFromCart, updateQuantity } from '../Store/slice/cartSlice';
import CheckoutSteps from '../components/CheckoutSteps';
import { useSyncCartPrices } from '../hooks/useSyncCartPrices';

export default function CartPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    useSyncCartPrices();

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    if (cartItems.length === 0) {
        return (
            <main className="container main-content empty-state">
                <CheckoutSteps currentStep={1} />
                <h2 style={{ marginBottom: 8 }}>Giỏ hàng của bạn đang trống</h2>
                <p style={{ marginBottom: 20 }}>Hãy chọn cho mình một bức tranh ưng ý nhé.</p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    ← Tiếp tục xem sản phẩm
                </button>
            </main>
        );
    }

    return (
        <main className="container main-content">
            <CheckoutSteps currentStep={1} />

            <div className="cart-layout">
                {/* Cột trái: Bảng sản phẩm trong giỏ */}
                <div>
                    <div className="cart-table-head">
                        <span>SẢN PHẨM</span>
                        <span>GIÁ</span>
                        <span>SỐ LƯỢNG</span>
                        <span>TỔNG PHỤ</span>
                    </div>

                    <div className="cart-list">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item cart-item-row">
                                <button
                                    type="button"
                                    className="remove-circle-btn"
                                    onClick={() => dispatch(removeFromCart(item.id))}
                                    title="Xóa khỏi giỏ"
                                >
                                    ×
                                </button>

                                <img
                                    src={item.image}
                                    alt={item.title}
                                    onClick={() => navigate(`/tranh/${item.id}`)}
                                />

                                <div className="cart-item-info">
                                    <h3 onClick={() => navigate(`/tranh/${item.id}`)}>{item.title}</h3>
                                    <p className="painting-artist">Họa sĩ: {item.artist}</p>
                                </div>

                                <div className="cart-item-price">
                                    {item.price.toLocaleString('vi-VN')}đ
                                    {item.originalPrice !== undefined && item.originalPrice > item.price && (
                                        <del className="old-price">{item.originalPrice.toLocaleString('vi-VN')}đ</del>
                                    )}
                                </div>

                                <div className="quantity-box">
                                    <button onClick={() => dispatch(updateQuantity({ id: item.id, amount: -1 }))}>-</button>
                                    <span>{item.quantity}</span>
                                    <button
                                        onClick={() => dispatch(updateQuantity({ id: item.id, amount: 1 }))}
                                        disabled={item.quantity >= item.stock}
                                        title={item.quantity >= item.stock ? `Chỉ còn ${item.stock} bức` : undefined}
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="cart-item-subtotal">
                                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="btn-secondary"
                        style={{ marginTop: 20 }}
                        onClick={() => navigate('/tat-ca')}
                    >
                        ← TIẾP TỤC XEM SẢN PHẨM
                    </button>
                </div>

                {/* Cột phải: Cộng giỏ hàng + nút Tiến hành thanh toán */}
                <div className="cart-summary">
                    <h3>CỘNG GIỎ HÀNG</h3>

                    <div className="summary-row">
                        <span>Tạm tính</span>
                        <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                    </div>
                    <div className="summary-row">
                        <span>Phí vận chuyển</span>
                        <span>Miễn phí</span>
                    </div>
                    <div className="summary-total">
                        <span>Tổng</span>
                        <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                    </div>

                    <button
                        type="button"
                        className="btn-primary"
                        style={{ width: '100%', padding: '13px 20px' }}
                        onClick={() => navigate('/thanh-toan')}
                    >
                        TIẾN HÀNH THANH TOÁN
                    </button>
                </div>
            </div>
        </main>
    );
}