import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../Store';
import { logout } from '../Store/slice/authSlice';
import { useAxios } from '../hooks/useAxios';
import { useFavorites } from '../hooks/useFavorites';
import type { Painting } from '../types/painting';
import { categories } from '../data/categories';
import { normalizeText } from '../utils/text';

const navItems: { to: string; label: string; end?: boolean }[] = [
    { to: '/', label: 'Trang chủ', end: true },
    { to: '/tat-ca', label: 'Tất cả tranh' },
    ...categories.map((c) => ({ to: c.path, label: c.name })),
    { to: '/lien-he', label: 'Liên hệ' },
];

const MAX_SUGGESTIONS = 5;

// In đậm phần chữ trùng với từ khóa đang gõ (không phân biệt dấu)
function highlight(text: string, query: string): ReactNode {
    const index = normalizeText(text).indexOf(normalizeText(query));
    if (index === -1) return text;
    return (
        <>
            {text.slice(0, index)}
            <mark>{text.slice(index, index + query.length)}</mark>
            {text.slice(index + query.length)}
        </>
    );
}

export default function Header() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [keyword, setKeyword] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Gợi ý tìm kiếm
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const searchRef = useRef<HTMLFormElement>(null);

    const user = useSelector((state: RootState) => state.auth.user);
    const { ids: favoriteIds } = useFavorites();

    const cartItems = useSelector(
        (state: RootState) => state.cart.items
    );

    const totalQuantity = cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    // Lấy danh sách tranh 1 lần để lọc gợi ý ngay trên trình duyệt
    const { data: allPaintings } = useAxios<Painting[]>('/paintings');

    const trimmedKeyword = keyword.trim();

    // Lọc theo tên tranh hoặc tên họa sĩ, không phân biệt dấu (giống cách lọc ở trang Tất cả tranh)
    const suggestions = useMemo(() => {
        if (!trimmedKeyword || !allPaintings) return [];
        const query = normalizeText(trimmedKeyword);
        return allPaintings
            .filter(
                (item) =>
                    normalizeText(item.title).includes(query) ||
                    normalizeText(item.artist).includes(query)
            )
            .slice(0, MAX_SUGGESTIONS);
    }, [allPaintings, trimmedKeyword]);

    const showSuggestions = suggestionsOpen && trimmedKeyword !== '';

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

    // Đóng gợi ý tìm kiếm khi bấm ra ngoài ô tìm kiếm
    useEffect(() => {
        if (!suggestionsOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setSuggestionsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [suggestionsOpen]);

    const handleLogout = () => {
        setMenuOpen(false);
        dispatch(logout());
        navigate('/');
    };

    const goToPainting = (painting: Painting) => {
        setSuggestionsOpen(false);
        setActiveIndex(-1);
        setKeyword('');
        navigate(`/tranh/${painting.id}`);
    };

    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Đang chọn một gợi ý bằng phím mũi tên thì Enter sẽ mở bức tranh đó
        if (showSuggestions && activeIndex >= 0 && suggestions[activeIndex]) {
            goToPainting(suggestions[activeIndex]);
            return;
        }

        setSuggestionsOpen(false);
        setActiveIndex(-1);

        if (trimmedKeyword) {
            navigate(`/tat-ca?search=${encodeURIComponent(trimmedKeyword)}`);
        } else {
            navigate('/tat-ca');
        }
    };

    const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSuggestionsOpen(true);
            setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, -1));
        } else if (e.key === 'Escape') {
            setSuggestionsOpen(false);
            setActiveIndex(-1);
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

                {/* Tìm kiếm + gợi ý */}
                <form className="search-box" onSubmit={handleSearch} ref={searchRef}>
                    <i className="bi bi-search"></i>
                    <input
                        type="text"
                        placeholder="Tìm tranh..."
                        value={keyword}
                        autoComplete="off"
                        role="combobox"
                        aria-expanded={showSuggestions}
                        aria-controls="search-suggestions"
                        aria-autocomplete="list"
                        aria-activedescendant={
                            showSuggestions && activeIndex >= 0 && suggestions[activeIndex]
                                ? `suggestion-${suggestions[activeIndex].id}`
                                : undefined
                        }
                        onChange={(e) => {
                            setKeyword(e.target.value);
                            setSuggestionsOpen(true);
                            setActiveIndex(-1);
                        }}
                        onFocus={() => setSuggestionsOpen(true)}
                        onKeyDown={handleSearchKeyDown}
                    />
                    <button type="submit">Tìm</button>

                    {showSuggestions && (suggestions.length > 0 || allPaintings) && (
                        <ul className="search-suggestions" id="search-suggestions" role="listbox">
                            {suggestions.length > 0 ? (
                                suggestions.map((item, index) => (
                                    <li
                                        key={item.id}
                                        id={`suggestion-${item.id}`}
                                        role="option"
                                        aria-selected={index === activeIndex}
                                        className={`suggestion-item ${index === activeIndex ? 'active' : ''}`}
                                        onClick={() => goToPainting(item)}
                                        onMouseEnter={() => setActiveIndex(index)}
                                    >
                                        <img src={item.image} alt="" loading="lazy" />
                                        <div className="suggestion-text">
                                            <span className="suggestion-title">
                                                {highlight(item.title, trimmedKeyword)}
                                            </span>
                                            <span className="suggestion-meta">
                                                {highlight(item.artist, trimmedKeyword)} · {item.categoryName}
                                            </span>
                                        </div>
                                        <span className="suggestion-price">
                                            {item.price.toLocaleString('vi-VN')}đ
                                        </span>
                                    </li>
                                ))
                            ) : (
                                <li className="suggestion-empty">Không tìm thấy tranh phù hợp</li>
                            )}
                        </ul>
                    )}
                </form>

                {/* Giỏ hàng + Tài khoản */}
                <div className="header-actions">

                    {/* Yêu thích: khách chưa đăng nhập dùng icon, đã đăng nhập thì nằm trong menu tài khoản */}
                    {!user && (
                        <Link
                            to="/yeu-thich"
                            className="btn-outline icon-btn"
                            aria-label={
                                favoriteIds.length > 0
                                    ? `Yêu thích, ${favoriteIds.length} tranh`
                                    : 'Yêu thích'
                            }
                            title="Yêu thích"
                        >
                            <i className="bi bi-heart"></i>
                            {favoriteIds.length > 0 && (
                                <span className="cart-badge">{favoriteIds.length}</span>
                            )}
                        </Link>
                    )}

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
                                        to="/tai-khoan"
                                        role="menuitem"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <i className="bi bi-person-gear"></i>
                                        Thông tin tài khoản
                                    </Link>
                                    <Link
                                        to="/don-hang"
                                        role="menuitem"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <i className="bi bi-receipt"></i>
                                        Đơn hàng của tôi
                                    </Link>
                                    <Link
                                        to="/yeu-thich"
                                        role="menuitem"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <i className="bi bi-heart"></i>
                                        Tranh yêu thích
                                        {favoriteIds.length > 0 && (
                                            <span className="badge">{favoriteIds.length}</span>
                                        )}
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
            </div>

            {/* Menu danh mục: thanh nền đen, tràn hết chiều ngang */}
            <div className="nav-bar">
                <nav className="container nav-links" aria-label="Danh mục tranh">
                    {navItems.map((item) => (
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
