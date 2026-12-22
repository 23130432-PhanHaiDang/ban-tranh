import { useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { api } from '../api/client';

const SHOP_EMAIL = 'support@tranhviet.vn';
const PHONE_REGEX = /^(0|\+84)\d{9,10}$/;
const TOPICS = ['Hỏi về tranh', 'Đơn hàng', 'Góp ý', 'Khác'];

const FAQS = [
    {
        q: 'Phí vận chuyển là bao nhiêu?',
        a: 'Cửa hàng miễn phí vận chuyển cho mọi đơn hàng.',
    },
    {
        q: 'Tôi có thể thanh toán bằng cách nào?',
        a: 'Bạn có thể thanh toán khi nhận hàng (COD), hoặc chuyển khoản trước 50% và trả phần còn lại khi nhận tranh.',
    },
    {
        q: 'Tôi có hủy đơn được không?',
        a: 'Được, khi đơn còn ở trạng thái "Chờ xác nhận". Bạn vào "Đơn hàng của tôi" và bấm "Hủy đơn".',
    },
];

export default function ContactPage() {
    const user = useSelector((state: RootState) => state.auth.user);

    // Đã đăng nhập thì điền sẵn thông tin
    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [topic, setTopic] = useState(TOPICS[0]);
    const [message, setMessage] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !message.trim()) {
            setStatus({ ok: false, text: 'Vui lòng điền đầy đủ các trường bắt buộc (*).' });
            return;
        }
        if (phone.trim() && !PHONE_REGEX.test(phone.trim())) {
            setStatus({ ok: false, text: 'Số điện thoại không hợp lệ.' });
            return;
        }

        setSubmitting(true);
        setStatus(null);
        try {
            await api.post('/contacts', {
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                topic,
                message: message.trim(),
                createdAt: new Date().toISOString(),
            });
            setMessage('');
            setStatus({ ok: true, text: 'Đã gửi thành công. Cảm ơn bạn đã liên hệ!' });
        } catch {
            setStatus({ ok: false, text: 'Không thể gửi tin nhắn, vui lòng thử lại.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="container main-content">
            <h1 className="page-title">Liên hệ</h1>
            <p className="page-subtitle" style={{ marginBottom: 24 }}>
                Bạn cần tư vấn chọn tranh? Hãy để lại lời nhắn cho chúng tôi.
            </p>

            <div className="checkout-page-layout">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="contact-name">Họ và tên <span className="req">*</span></label>
                        <input
                            id="contact-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="form-row-2">
                        <div className="form-group">
                            <label htmlFor="contact-email">Email <span className="req">*</span></label>
                            <input
                                id="contact-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="contact-phone">Số điện thoại</label>
                            <input
                                id="contact-phone"
                                type="tel"
                                placeholder="0901234567"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="contact-topic">Chủ đề</label>
                        <select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                            {TOPICS.map((item) => (
                                <option key={item} value={item}>{item}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="contact-message">Nội dung <span className="req">*</span></label>
                        <textarea
                            id="contact-message"
                            rows={5}
                            required
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                    </div>

                    {status && (
                        <p role="status" style={{ marginBottom: 12, color: status.ok ? '#059669' : '#dc2626' }}>
                            {status.text}
                        </p>
                    )}

                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Đang gửi...' : 'Gửi tin nhắn'}
                    </button>
                </form>

                <div className="order-success-card">
                    <h2 className="checkout-heading">Thông tin cửa hàng</h2>
                    <ul className="footer-list" style={{ color: '#374151' }}>
                        <li><i className="bi bi-geo-alt-fill"></i> 123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</li>
                        <li><i className="bi bi-telephone-fill"></i> <a href="tel:19001234">1900 1234</a></li>
                        <li><i className="bi bi-envelope-fill"></i> <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a></li>
                        <li><i className="bi bi-clock-fill"></i> 8:00 – 21:00, Thứ 2 – Chủ nhật</li>
                    </ul>
                </div>
            </div>

            <section style={{ marginTop: 40 }}>
                <h2 className="section-title">Câu hỏi thường gặp</h2>
                <div className="review-list">
                    {FAQS.map((faq) => (
                        <details key={faq.q} className="review-item">
                            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{faq.q}</summary>
                            <p className="review-comment" style={{ marginTop: 8 }}>{faq.a}</p>
                        </details>
                    ))}
                </div>
            </section>
        </main>
    );
}
