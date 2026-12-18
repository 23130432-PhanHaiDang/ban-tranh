import { Link } from 'react-router-dom';

const quickLinks = [
	{ to: '/', label: 'Trang chủ' },
	{ to: '/tat-ca', label: 'Tất cả tranh' },
	{ to: '/phong-canh', label: 'Phong cảnh' },
	{ to: '/chan-dung', label: 'Chân dung' },
	{ to: '/truu-tuong', label: 'Trừu tượng' },
	{ to: '/tinh-vat', label: 'Tĩnh vật' },
];

export default function Footer() {
	return (
		<footer className="footer">
			<div className="container">
				<div className="footer-grid">
					{/* Cột 1: Thương hiệu */}
					<div className="footer-col">
						<div className="footer-brand">
							<i className="bi bi-palette-fill"></i>
							<strong>Tranh Việt</strong>
						</div>
						<p className="footer-desc">
							Cửa hàng tranh nghệ thuật chọn lọc từ các họa sĩ Việt Nam. Chúng tôi
							mang đến những tác phẩm phong cảnh, chân dung, trừu tượng và tĩnh vật
							để làm đẹp không gian sống của bạn.
						</p>
					</div>

					{/* Cột 2: Liên kết nhanh */}
					<div className="footer-col">
						<h4 className="footer-heading">Danh mục</h4>
						<ul className="footer-list">
							{quickLinks.map((item) => (
								<li key={item.to}>
									<Link to={item.to}>{item.label}</Link>
								</li>
							))}
						</ul>
					</div>

					{/* Cột 3: Liên hệ & hỗ trợ */}
					<div className="footer-col">
						<h4 className="footer-heading">Liên hệ &amp; Hỗ trợ</h4>
						<ul className="footer-list footer-contact">
							<li>
								<i className="bi bi-geo-alt-fill"></i>
								<span>123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</span>
							</li>
							<li>
								<i className="bi bi-telephone-fill"></i>
								<a href="tel:19001234">Hotline: 1900 1234</a>
							</li>
							<li>
								<i className="bi bi-envelope-fill"></i>
								<a href="mailto:support@tranhviet.vn">support@tranhviet.vn</a>
							</li>
							<li>
								<i className="bi bi-clock-fill"></i>
								<span>8:00 – 21:00, Thứ 2 – Chủ nhật</span>
							</li>
						</ul>
					</div>
				</div>

				<div className="footer-bottom">
					<p>&copy; 2026 Tranh Việt. All rights reserved.</p>
				</div>
			</div>
		</footer>
	);
}
