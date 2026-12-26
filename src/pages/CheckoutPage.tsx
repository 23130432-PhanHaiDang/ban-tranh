import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../Store';
import { clearCart } from '../Store/slice/cartSlice';
import { api } from '../api/client';
import type { NewOrder, Order } from '../types/order';
import CheckoutSteps from '../components/CheckoutSteps';
import { PROVINCES } from '../data/provinces';
import ProvinceSelect from '../components/ProvinceSelect';
import { useSyncCartPrices } from '../hooks/useSyncCartPrices';
import type { Voucher } from '../types/voucher';
import { checkVoucher, formatPrice } from '../utils/price';

const PAYMENT_METHODS = [
    {
        id: 'bank_transfer',
        label: 'Chuyển khoản qua ngân hàng',
        desc: 'Sau khi đặt hàng, bạn sẽ chuyển khoản trước 50% số tiền trên tổng đơn hàng và chúng tôi sẽ ship hàng đến nơi và nhận số tiền còn lại qua chuyển khoản hoặc tiền mặt.',
    },
    {
        id: 'cod',
        label: 'Thanh toán khi nhận hàng (COD)',
        desc: 'Thanh toán toàn bộ tiền mặt trực tiếp cho nhân viên giao hàng khi nhận tranh.',
    },
];

export default function CheckoutPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const user = useSelector((state: RootState) => state.auth.user);

    const [lastName, setLastName] = useState('');
    const [firstName, setFirstName] = useState('');
    // const [country, setCountry] = useState('Việt Nam');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [note, setNote] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].label);

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Mã giảm giá
    const [voucherInput, setVoucherInput] = useState('');
    const [voucher, setVoucher] = useState<Voucher | null>(null);
    const [voucherError, setVoucherError] = useState<string | null>(null);
    const [checkingVoucher, setCheckingVoucher] = useState(false);

    const { syncing } = useSyncCartPrices();

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // Tính lại mỗi lần hiển thị, phòng khi giỏ hàng thay đổi làm mã không còn hợp lệ
    const voucherCheck = voucher ? checkVoucher(voucher, subtotal) : null;
    const discountAmount = voucherCheck?.ok ? voucherCheck.discount : 0;
    const totalAmount = subtotal - discountAmount;

    if (cartItems.length === 0) {
        return (
            <main className="container main-content empty-state">
                <CheckoutSteps currentStep={2} />
                <h2 style={{ marginBottom: 8 }}>Chưa có sản phẩm để thanh toán</h2>
                <p style={{ marginBottom: 20 }}>Vui lòng chọn tranh vào giỏ hàng trước khi thanh toán.</p>
                <button className="btn-primary" onClick={() => navigate('/tat-ca')}>
                    ← Tiếp tục xem sản phẩm
                </button>
            </main>
        );
    }

    const applyVoucher = async () => {
        const code = voucherInput.trim().toUpperCase();
        if (!code) {
            setVoucherError('Vui lòng nhập mã giảm giá.');
            return;
        }

        setCheckingVoucher(true);
        setVoucherError(null);
        try {
            const res = await api.get<Voucher[]>('/vouchers', { params: { code } });
            const found = res.data[0];
            const result = checkVoucher(found, subtotal);
            if (result.ok) {
                setVoucher(found);
                setVoucherInput('');
            } else {
                setVoucher(null);
                setVoucherError(result.message);
            }
        } catch {
            setVoucherError('Không kiểm tra được mã. Hãy thử lại.');
        } finally {
            setCheckingVoucher(false);
        }
    };

    const handlePlaceOrder = async (e: FormEvent) => {
        e.preventDefault();
        if (!user) return;

        if (!lastName.trim() || !firstName.trim() || !address.trim() || !city.trim() || !phone.trim() || !email.trim()) {
            setSubmitError('Vui lòng điền đầy đủ các trường bắt buộc (*).');
            return;
        }

        if (voucherCheck && !voucherCheck.ok) {
            setSubmitError(`${voucherCheck.message} Hãy bỏ mã hoặc chọn mã khác.`);
            return;
        }

        const fullName = `${lastName.trim()} ${firstName.trim()}`;
        const fullAddress = `${address.trim()}, ${city.trim()}`;

        const newOrder: NewOrder = {
            userId: user.id,
            customerName: fullName,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            city: city.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: fullAddress,
            note: note.trim(),
            paymentMethod,
            items: cartItems.map((item) => ({
                paintingId: item.id,
                title: item.title,
                price: item.price,
                quantity: item.quantity,
            })),
            subtotal,
            ...(voucher && discountAmount > 0 ? { voucherCode: voucher.code, discountAmount } : {}),
            totalAmount,
            createdAt: new Date().toISOString(),
        };

        setSubmitting(true);
        setSubmitError(null);
        try {
            const res = await api.post<Order>('/orders', newOrder);
            dispatch(clearCart());
            navigate(`/don-hang-hoan-tat/${res.data.id}`, {
                replace: true,
                state: { order: res.data },
            });
        } catch {
            setSubmitError('Không thể gửi đơn hàng. Hãy kiểm tra json-server đang chạy rồi thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="container main-content">
            <CheckoutSteps currentStep={2} />

            <form className="checkout-page-layout" onSubmit={handlePlaceOrder}>
                {/* Cột trái: Thông tin thanh toán */}
                <div className="billing-section">
                    <h2 className="checkout-heading">THÔNG TIN THANH TOÁN</h2>

                    <div className="form-row-2">
                        <div className="form-group">
                            <label>Họ <span className="req">*</span></label>
                            <input
                                type="text"
                                placeholder="Ví dụ: Nguyễn"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Tên <span className="req">*</span></label>
                            <input
                                type="text"
                                placeholder="Ví dụ: Văn A"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                        </div>
                    </div>

                    {/*<div className="form-group">*/}
                    {/*    <label>Quốc gia/Khu vực <span className="req">*</span></label>*/}
                    {/*    <select value={country} onChange={(e) => setCountry(e.target.value)}>*/}
                    {/*        <option value="Việt Nam">Việt Nam</option>*/}
                    {/*    </select>*/}
                    {/*</div>*/}

                    <div className="form-group">
                        <label>Địa chỉ <span className="req">*</span></label>
                        <input
                            type="text"
                            placeholder="Số nhà, tên đường, phường/xã..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Tỉnh / Thành phố <span className="req">*</span></label>
                        <ProvinceSelect value={city} onChange={setCity} options={PROVINCES} />
                    </div>

                    <div className="form-group">
                        <label>Số điện thoại <span className="req">*</span></label>
                        <input
                            type="tel"
                            placeholder="Ví dụ: 0912345678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Địa chỉ email <span className="req">*</span></label>
                        <input
                            type="email"
                            placeholder="Ví dụ: email@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Ghi chú đơn hàng (tuỳ chọn)</label>
                        <textarea
                            rows={3}
                            placeholder="Ghi chú về đơn hàng, ví dụ: thời gian hay chỉ dẫn địa điểm giao hàng chi tiết hơn."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>
                </div>

                {/* Cột phải: Đơn hàng của bạn */}
                <div className="order-review-box">
                    <h2 className="checkout-heading">ĐƠN HÀNG CỦA BẠN</h2>

                    <div className="review-table">
                        <div className="review-row review-head">
                            <span>SẢN PHẨM</span>
                            <span>TỔNG PHỤ</span>
                        </div>

                        {cartItems.map((item) => (
                            <div key={item.id} className="review-row">
                                <span>
                                    {item.title} <strong>× {item.quantity}</strong>
                                </span>
                                <span className="review-price">
                                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                </span>
                            </div>
                        ))}

                        <div className="review-row">
                            <span><strong>Tạm tính</strong></span>
                            <span className="review-price">{formatPrice(subtotal)}</span>
                        </div>

                        {voucher && discountAmount > 0 && (
                            <div className="review-row">
                                <span><strong>Giảm giá ({voucher.code})</strong></span>
                                <span className="discount-text">-{formatPrice(discountAmount)}</span>
                            </div>
                        )}

                        <div className="review-row">
                            <span><strong>Phí vận chuyển</strong></span>
                            <span>Miễn phí</span>
                        </div>

                        <div className="review-row review-total">
                            <span>Tổng</span>
                            <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                        </div>
                    </div>

                    <div className="voucher-box">
                        <label htmlFor="voucher">Mã giảm giá</label>
                        <div className="voucher-input">
                            <input
                                id="voucher"
                                type="text"
                                placeholder="Nhập mã, ví dụ WELCOME10"
                                value={voucherInput}
                                onChange={(e) => setVoucherInput(e.target.value)}
                                onKeyDown={(e) => {
                                    // Enter ở ô này là áp mã, không phải đặt hàng
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        applyVoucher();
                                    }
                                }}
                            />
                            <button type="button" className="btn-secondary" onClick={applyVoucher} disabled={checkingVoucher}>
                                {checkingVoucher ? '...' : 'Áp dụng'}
                            </button>
                        </div>
                        {voucherError && <p className="voucher-error">{voucherError}</p>}
                        {voucherCheck && !voucherCheck.ok && <p className="voucher-error">{voucherCheck.message}</p>}
                        {voucher && (
                            <p className="voucher-applied">
                                Mã <strong>{voucher.code}</strong>{' '}
                                <button type="button" className="clear-search" onClick={() => setVoucher(null)}>
                                    (Bỏ mã)
                                </button>
                            </p>
                        )}
                    </div>

                    <div className="payment-methods">
                        {PAYMENT_METHODS.map((method) => (
                            <div key={method.id} className="payment-option">
                                <label className="payment-label">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        checked={paymentMethod === method.label}
                                        onChange={() => setPaymentMethod(method.label)}
                                    />
                                    <strong>{method.label}</strong>
                                </label>
                                {paymentMethod === method.label && (
                                    <p className="payment-desc">{method.desc}</p>
                                )}
                            </div>
                        ))}
                    </div>

                    {submitError && (
                        <p style={{ color: '#dc2626', fontSize: 14, marginBottom: 12 }}>{submitError}</p>
                    )}

                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ width: '100%', padding: '14px 20px', fontSize: 15 }}
                        disabled={submitting || syncing || checkingVoucher}
                    >
                        {submitting ? 'ĐANG XỬ LÝ...' : 'ĐẶT HÀNG'}
                    </button>
                </div>
            </form>
        </main>
    );
}