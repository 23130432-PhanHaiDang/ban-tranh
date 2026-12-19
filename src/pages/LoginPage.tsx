import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api/client';
import type { RootState } from '../Store';
import { loginSuccess } from '../Store/slice/authSlice';
import type { AuthResponse } from '../types/auth';
import './auth.css';

export default function LoginPage() {
    const dispatch = useDispatch();
    const location = useLocation();
    const token = useSelector((state: RootState) => state.auth.token);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Trang người dùng định vào trước khi bị chuyển sang đăng nhập
    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/';

    // Đã đăng nhập (kể cả vừa đăng nhập xong) thì chuyển đi luôn
    if (token) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !password) {
            setError('Vui lòng nhập email và mật khẩu.');
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            const res = await api.post<AuthResponse>('/login', { email: email.trim(), password });
            dispatch(loginSuccess(res.data));
        } catch (err) {
            setError(
                axios.isAxiosError(err) && err.response?.data?.message
                    ? err.response.data.message
                    : 'Không thể kết nối tới máy chủ. Hãy chắc chắn server đang chạy (npm run server).'
            );
            setSubmitting(false);
        }
    };

    return (
        <main className="container main-content">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1 className="auth-title">Đăng nhập</h1>
                <p className="auth-subtitle">Chào mừng bạn quay lại Tranh Việt</p>

                {from && <p className="auth-notice">Bạn cần đăng nhập để tiếp tục.</p>}

                <label className="auth-field">
                    <span>Email</span>
                    <input
                        type="email"
                        placeholder="ban@example.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>

                <label className="auth-field">
                    <span>Mật khẩu</span>
                    <input
                        type="password"
                        placeholder="Nhập mật khẩu"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </label>

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" className="btn-primary auth-submit" disabled={submitting}>
                    {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </button>

                <p className="auth-switch">
                    Chưa có tài khoản? <Link to="/dang-ky" state={location.state}>Đăng ký ngay</Link>
                </p>
            </form>
        </main>
    );
}
