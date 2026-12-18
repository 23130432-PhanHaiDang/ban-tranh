<<<<<<< HEAD
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store';

const categories = [
    { to: '/', label: 'Trang chủ', end: true },
    { to: '/tat-ca', label: 'Tất cả tranh' },
    { to: '/phong-canh', label: 'Phong cảnh' },
    { to: '/chan-dung', label: 'Chân dung' },
    { to: '/truu-tuong', label: 'Trừu tượng' },
    { to: '/tinh-vat', label: 'Tĩnh vật' },
];
=======
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {useState} from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store';


>>>>>>> origin/main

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
<<<<<<< HEAD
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
                    <button className="btn-outline" onClick={() => navigate('/don-hang')}>
                        <i className="bi bi-receipt"></i>
                        <span className="btn-label">Đơn hàng</span>
                    </button>
                    <button className="btn-outline" onClick={() => navigate('/gio-hang')}>
                        <i className="bi bi-cart3"></i>
                        <span className="btn-label">Giỏ hàng</span>
                        <span className="badge">{totalQuantity}</span>
                    </button>
                    <button className="btn-outline" onClick={() => navigate('/dang-nhap')}>
                        <i className="bi bi-person-circle"></i>
                        <span className="btn-label">Đăng nhập</span>
                    </button>
                </div>

                {/* Menu danh mục */}
                <nav className="nav-links">
                    {categories.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </header>
    );
}
=======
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
>>>>>>> origin/main
