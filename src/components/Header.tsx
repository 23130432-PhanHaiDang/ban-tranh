import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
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
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const user = useSelector((state: RootState) => state.auth.user);

    const cartItems = useSelector(
        (state: RootState) => state.cart.items
    );

    const totalQuantity = cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    // Đóng menu người dùng khi bấm ra ngoài hoặc nhấn Escape
    useEffect(() => {
        if (!menuOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [menuOpen]);

    const handleLogout = () => {
        setMenuOpen(false);
        dispatch(logout());
        navigate('/');
    };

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

                {/* Giỏ hàng + Tài khoản */}
                <div className="header-actions">

                    {/* Giỏ hàng: chỉ icon + badge (ẩn khi giỏ trống) */}
                    <Link
                        to="/gio-hang"
                        className="btn-outline icon-btn"
                        aria-label={
                            totalQuantity > 0
                                ? `Giỏ hàng, ${totalQuantity} sản phẩm`
                                : 'Giỏ hàng'
                        }
                        title="Giỏ hàng"
                    >
                        <i className="bi bi-cart3"></i>
                        {totalQuantity > 0 && (
                            <span className="cart-badge">{totalQuantity}</span>
                        )}
                    </Link>

                    {user ? (
                        /* Đã đăng nhập: menu thả xuống */
                        <div className="user-menu" ref={menuRef}>
                            <button
                                type="button"
                                className="btn-outline user-trigger"
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen((open) => !open)}
                            >
                                <i className="bi bi-person-circle"></i>
                                <span className="btn-label user-name">{user.name}</span>
                                <i className={`bi bi-chevron-down chevron ${menuOpen ? 'open' : ''}`}></i>
                            </button>

                            {menuOpen && (
                                <div className="user-dropdown" role="menu">
                                    <Link
                                        to="/don-hang"
                                        role="menuitem"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <i className="bi bi-receipt"></i>
                                        Đơn hàng của tôi
                                    </Link>
                                    <div className="user-dropdown-divider"></div>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        className="logout"
                                        onClick={handleLogout}
                                    >
                                        <i className="bi bi-box-arrow-right"></i>
                                        Đăng xuất
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Chưa đăng nhập: Đăng nhập (viền) + Đăng ký (nền đặc) */
                        <>
                            <Link to="/dang-nhap" className="btn-outline">
                                <i className="bi bi-person-circle"></i>
                                <span className="btn-label">Đăng nhập</span>
                            </Link>
                            <Link to="/dang-ky" className="btn-solid">
                                <i className="bi bi-person-plus"></i>
                                <span className="btn-label">Đăng ký</span>
                            </Link>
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
