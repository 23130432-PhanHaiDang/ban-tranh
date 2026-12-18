import {Routes, Route} from 'react-router-dom';
import HomePage from '../pages/HomePage';
import PaintingsPage from '../pages/PaintingsPage';
import PaintingsDetailPage from '../pages/PaintingsDetailPage';
import CartPage from '../pages/CartPage';
<<<<<<< HEAD
import OrdersPage from '../pages/OrdersPage';
import Layout from './Layout';
=======
>>>>>>> origin/main

export default function AppRouter() {
    return (
        <Routes>
<<<<<<< HEAD
            <Route element={<Layout />}>
=======
>>>>>>> origin/main
            {/* Trang chủ */}
            <Route path="/" element={<HomePage/>}/>

            {/* Dùng chung 1 component PaintingsPage cho Tất cả tranh và 4 danh mục */}
            <Route path="/tat-ca" element={<PaintingsPage title="Tất cả tranh" />} />
            <Route path="/phong-canh" element={<PaintingsPage category="phong-canh" title="Tranh Phong cảnh" />} />
            <Route path="/chan-dung" element={<PaintingsPage category="chan-dung" title="Tranh Chân dung" />} />
            <Route path="/truu-tuong" element={<PaintingsPage category="truu-tuong" title="Tranh Trừu tượng" />} />
            <Route path="/tinh-vat" element={<PaintingsPage category="tinh-vat" title="Tranh Tĩnh vật" />} />
            <Route path="/tranh/:id" element={<PaintingsDetailPage />} />

            <Route path="/gio-hang" element={<CartPage />} />
<<<<<<< HEAD
            <Route path="/don-hang" element={<OrdersPage />} />
            <Route path="/dang-nhap" element={<div className="container main-content"><h2>Đăng nhập</h2></div>} />
            <Route path="*" element={<div className="container main-content"><h2>404 - Không tìm thấy trang</h2></div>} />
            </Route>
=======
            <Route path="/dang-nhap" element={<div className="container main-content"><h2>Đăng nhập</h2></div>} />
            <Route path="*" element={<div className="container main-content"><h2>404 - Không tìm thấy trang</h2></div>} />
>>>>>>> origin/main
        </Routes>
    );
}