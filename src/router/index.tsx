import { Navigate, Route, Routes } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import PaintingsPage from '../pages/PaintingsPage';
import PaintingsDetailPage from '../pages/PaintingsDetailPage';
import CartPage from '../pages/CartPage';
import OrdersPage from '../pages/OrdersPage';
import ProfilePage from '../pages/ProfilePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProtectedRoute from '../components/ProtectedRoute';
import { categories } from '../data/categories';
import CheckoutPage from '../pages/CheckoutPage';
import OrderReceivedPage from '../pages/OrderReceivedPage';
import FavoritesPage from '../pages/FavoritesPage';
import ContactPage from '../pages/ContactPage';
import PromotionsPage from '../pages/PromotionsPage';

export default function AppRouter() {
    return (
        <Routes>
            {/* ===== Trang công khai ===== */}
            <Route path="/" element={<HomePage />} />

            <Route path="/tat-ca" element={<PaintingsPage />} />
            {/* Các trang danh mục được tạo từ data/categories.ts */}
            {categories.map((cat) => (
                <Route
                    key={cat.slug}
                    path={cat.path}
                    element={<PaintingsPage category={cat.slug} title={cat.title} />}
                />
            ))}
            <Route path="/tranh/:id" element={<PaintingsDetailPage />} />
            <Route path="/lien-he" element={<ContactPage />} />
            <Route path="/khuyen-mai" element={<PromotionsPage />} />

            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />

            {/* ===== Trang cần đăng nhập ===== */}
            <Route element={<ProtectedRoute />}>
                <Route path="/yeu-thich" element={<FavoritesPage />} />
                <Route path="/gio-hang" element={<CartPage />} />
                <Route path="/thanh-toan" element={<CheckoutPage />} />
                <Route path="/don-hang-hoan-tat/:id" element={<OrderReceivedPage />} />
                <Route path="/don-hang" element={<OrdersPage />} />
                <Route path="/tai-khoan" element={<ProfilePage />} />
            </Route>

            {/* Đường dẫn không tồn tại thì về trang chủ */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
