import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header() {
    const navigate = useNavigate();

    return (
        <header className="header">
            <div className="container header-inner">
                {/* Logo + Menu */}
                <div className="header-left">
                    <Link to="/" className="logo">
                        <span>🎨</span>
                        <strong>Tranh Việt</strong>
                    </Link>
                    <nav className="nav-links">
                        <NavLink to="/" end>Trang chủ</NavLink>
                        <NavLink to="/tat-ca">Tất cả tranh</NavLink>
                        <NavLink to="/phong-canh">Phong cảnh</NavLink>
                        <NavLink to="/chan-dung">Chân dung</NavLink>
                        <NavLink to="/truu-tuong">Trừu tượng</NavLink>
                        <NavLink to="/tinh-vat">Tĩnh vật</NavLink>
                    </nav>
                </div>

                {/* Tìm kiếm + Giỏ hàng + Đăng nhập */}
                <div className="header-right">
                    <div className="search-box">
                        <input type="text" placeholder="Tìm tranh..." />
                        <button type="button">Tìm</button>
                    </div>
                    <button className="btn-outline" onClick={() => navigate('/gio-hang')}>
                        🛒 Giỏ hàng <span className="badge">1</span>
                    </button>
                    <button className="btn-outline" onClick={() => navigate('/dang-nhap')}>
                        Đăng nhập
                    </button>
                </div>
            </div>
        </header>
    );
}