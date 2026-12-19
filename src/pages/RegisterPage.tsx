import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api/client';
import type { RootState } from '../Store';
import { loginSuccess } from '../Store/slice/authSlice';
import type { AuthResponse } from '../types/auth';
import './auth.css';

export default function RegisterPage() {
    const dispatch = useDispatch();
    const location = useLocation();
    const token = useSelector((state: RootState) => state.auth.token);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
    const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/';

    // Đăng ký xong được đăng nhập luôn nên token xuất hiện thì chuyển đi
    if (token) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setError('Vui lòng điền đầy đủ thông tin.');
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setError('Email không hợp lệ.');
            return;
        }
        if (password.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Mật khẩu nhập lại không khớp.');
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            const res = await api.post<AuthResponse>('/register', {
                name: name.trim(),
                email: email.trim(),
                password,
            });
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
                <h1 className="auth-title">Đăng ký</h1>
                <p className="auth-subtitle">Tạo tài khoản để đặt tranh và theo dõi đơn hàng</p>

                <label className="auth-field">
                    <span>Họ và tên</span>
                    <input
                        type="text"
                        placeholder="Nguyễn Văn A"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </label>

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
                        placeholder="Ít nhất 6 ký tự"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </label>

                <label className="auth-field">
                    <span>Nhập lại mật khẩu</span>
                    <input
                        type="password"
                        placeholder="Nhập lại mật khẩu"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </label>

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" className="btn-primary auth-submit" disabled={submitting}>
                    {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
                </button>

                <p className="auth-switch">
                    Đã có tài khoản? <Link to="/dang-nhap" state={location.state}>Đăng nhập</Link>
                </p>
            </form>
        </main>
    );
}
