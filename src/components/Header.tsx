import {Link, NavLink, useNavigate} from 'react-router-dom';
import {useState} from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store';



export default function Header() {
    const navigate = useNavigate();
    const [keyword, setKeyword] = useState('');
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (keyword.trim()) {
            navigate(`/tat-ca?search=${encodeURIComponent(keyword.trim())}`);
        } else {
            navigate('/tat-ca');
        }
    };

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
                    <form className="search-box" onSubmit={handleSearch}>
                        <input type="text" placeholder="Tìm tranh..." value={keyword}
                               onChange={(e) => setKeyword(e.target.value)}
                        />
                        <button type="submit">Tìm</button>
                    </form>
                    <button className="btn-outline" onClick={() => navigate('/gio-hang')}>
                        🛒 Giỏ hàng <span className="badge">{totalQuantity}</span>
                    </button>
                    <button className="btn-outline" onClick={() => navigate('/dang-nhap')}>
                        Đăng nhập
                    </button>
                </div>
            </div>
        </header>
    );
}