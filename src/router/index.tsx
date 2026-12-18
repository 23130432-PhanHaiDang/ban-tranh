import {Routes, Route} from 'react-router-dom';
import HomePage from '../pages/HomePage';

export default function AppRouter() {
    return (
        <Routes>
            {/* Trang chủ */}
            <Route path="/" element={<HomePage/>}/>

            {/* Các trang khác (tạm thời hiển thị text để test chuyển trang) */}
            <Route path="/tat-ca" element={<div className="container main-content"><h2>Trang Tất cả tranh</h2></div>}/>
            <Route path="/phong-canh"
                   element={<div className="container main-content"><h2>Tranh Phong cảnh</h2></div>}/>
            <Route path="/chan-dung" element={<div className="container main-content"><h2>Tranh Chân dung</h2></div>}/>
            <Route path="/truu-tuong"
                   element={<div className="container main-content"><h2>Tranh Trừu tượng</h2></div>}/>
            <Route path="/tinh-vat" element={<div className="container main-content"><h2>Tranh Tĩnh vật</h2></div>}/>
            <Route path="/gio-hang" element={<div className="container main-content"><h2>Giỏ hàng của bạn</h2></div>}/>
            <Route path="/dang-nhap" element={<div className="container main-content"><h2>Đăng nhập</h2></div>}/>

            {/* Trang báo lỗi nếu gõ sai link */}
            <Route path="*"
                   element={<div className="container main-content"><h2>404 - Không tìm thấy trang</h2></div>}/>
        </Routes>
    );
}