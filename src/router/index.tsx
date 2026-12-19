import { Navigate, Route, Routes } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import PaintingsPage from '../pages/PaintingsPage';
import PaintingsDetailPage from '../pages/PaintingsDetailPage';
import CartPage from '../pages/CartPage';
import OrdersPage from '../pages/OrdersPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProtectedRoute from '../components/ProtectedRoute';

export default function AppRouter() {
    return (
        <Routes>
            {/* ===== Trang công khai ===== */}
            <Route path="/" element={<HomePage />} />

            <Route path="/tat-ca" element={<PaintingsPage />} />
            <Route path="/phong-canh" element={<PaintingsPage category="phong-canh" title="Tranh phong cảnh" />} />
            <Route path="/chan-dung" element={<PaintingsPage category="chan-dung" title="Tranh chân dung" />} />
            <Route path="/truu-tuong" element={<PaintingsPage category="truu-tuong" title="Tranh trừu tượng" />} />
            <Route path="/tinh-vat" element={<PaintingsPage category="tinh-vat" title="Tranh tĩnh vật" />} />
            <Route path="/tranh/:id" element={<PaintingsDetailPage />} />

            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />

            {/* ===== Trang cần đăng nhập ===== */}
            <Route element={<ProtectedRoute />}>
                <Route path="/gio-hang" element={<CartPage />} />
                <Route path="/don-hang" element={<OrdersPage />} />
            </Route>

            {/* Đường dẫn không tồn tại thì về trang chủ */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
