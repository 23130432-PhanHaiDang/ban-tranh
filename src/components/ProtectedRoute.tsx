import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { RootState } from '../Store';

// Bọc các route cần đăng nhập. Chưa đăng nhập thì chuyển về /dang-nhap
// và nhớ trang đang định vào để quay lại sau khi đăng nhập xong.
export default function ProtectedRoute() {
    const token = useSelector((state: RootState) => state.auth.token);
    const location = useLocation();

    if (!token) {
        return <Navigate to="/dang-nhap" replace state={{ from: location }} />;
    }

    return <Outlet />;
}
