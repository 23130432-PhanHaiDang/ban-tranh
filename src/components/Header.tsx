
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { logout } from '../Store/slice/authSlice';

const categories = [
    { to: '/', label: 'Trang chủ', end: true },
    { to: '/tat-ca', label: 'Tất cả tranh' },
    { to: '/phong-canh', label: 'Phong cảnh' },
    { to: '/chan-dung', label: 'Chân dung' },
    { to: '/truu-tuong', label: 'Trừu tượng' },
    { to: '/tinh-vat', label: 'Tĩnh vật' },
];

export default function Header() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [keyword, setKeyword] = useState('');

    const user = useSelector((state: RootState) => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    const cartItems = useSelector(
        (state: RootState) => state.cart.items
    );

    const totalQuantity = cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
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

                {/* Logo */}
                <Link to="/" className="logo">
                    <i className="bi bi-palette-fill"></i>
                    <strong>Tranh Việt</strong>
                </Link>

                {/* Tìm kiếm */}
                <form className="search-box" onSubmit={handleSearch}>
                    <i className="bi bi-search"></i>
                    <input
                        type="text"
                        placeholder="Tìm tranh..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                    <button type="submit">Tìm</button>
                </form>

                {/* Đơn hàng + Giỏ hàng + Đăng nhập */}
                <div className="header-actions">

                    <button
                        className="btn-outline"
                        onClick={() => navigate('/don-hang')}
                    >
                        <i className="bi bi-receipt"></i>
                        <span className="btn-label">Đơn hàng</span>
                    </button>

                    <button
                        className="btn-outline"
                        onClick={() => navigate('/gio-hang')}
                    >
                        <i className="bi bi-cart3"></i>
                        <span className="btn-label">Giỏ hàng</span>
                        <span className="badge">{totalQuantity}</span>
                    </button>

                    {user ? (
                        <>
                            <span className="user-greeting">
                                <i className="bi bi-person-circle"></i>
                                <span className="btn-label">{user.name}</span>
                            </span>
                            <button className="btn-outline" onClick={handleLogout}>
                                <i className="bi bi-box-arrow-right"></i>
                                <span className="btn-label">Đăng xuất</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                className="btn-outline"
                                onClick={() => navigate('/dang-nhap')}
                            >
                                <i className="bi bi-person-circle"></i>
                                <span className="btn-label">Đăng nhập</span>
                            </button>
                            <button
                                className="btn-outline"
                                onClick={() => navigate('/dang-ky')}
                            >
                                <i className="bi bi-person-plus"></i>
                                <span className="btn-label">Đăng ký</span>
                            </button>
                        </>
                    )}

                </div>

                {/* Menu danh mục */}
                <nav className="nav-links">
                    {categories.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

            </div>
        </header>
    );
}
