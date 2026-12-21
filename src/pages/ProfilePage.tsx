import { useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api/client';
import type { RootState } from '../Store';
import { logout, updateUser } from '../Store/slice/authSlice';
import { clearCart } from '../Store/slice/cartSlice';
import { useAxios } from '../hooks/useAxios';
import type { Order } from '../types/order';
import type { User } from '../types/auth';
import PasswordInput from '../components/PasswordInput';
import '../css/auth.css';
import '../css/profile.css';

const PHONE_REGEX = /^(0|\+84)\d{9,10}$/;

interface Message {
    type: 'success' | 'error';
    text: string;
}

export default function ProfilePage() {
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);

    // ----- Thông tin cá nhân -----
    const [name, setName] = useState(user?.name ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [address, setAddress] = useState(user?.address ?? '');
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMsg, setProfileMsg] = useState<Message | null>(null);

    // ----- Đổi mật khẩu -----
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState<Message | null>(null);

    // ----- Xóa tài khoản -----
    const [deletePassword, setDeletePassword] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    // Khung bên phải đang hiển thị form nào
    const [panel, setPanel] = useState<'info' | 'password' | 'delete'>('info');

    // Số đơn hàng đã đặt (hiển thị ở phần tóm tắt)
    const { data: orders } = useAxios<Order[]>(`/orders?userId=${user?.id}`);

    if (!user) return null;

    const unchanged =
        name.trim() === user.name &&
        phone.trim() === (user.phone ?? '') &&
        address.trim() === (user.address ?? '');

    const handleProfileSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setProfileMsg(null);

        if (!name.trim()) {
            setProfileMsg({ type: 'error', text: 'Vui lòng nhập họ và tên.' });
            return;
        }
        if (phone.trim() && !PHONE_REGEX.test(phone.trim())) {
            setProfileMsg({ type: 'error', text: 'Số điện thoại không hợp lệ.' });
            return;
        }

        setSavingProfile(true);
        try {
            const res = await api.patch<User>(`/users/${user.id}`, {
                name: name.trim(),
                phone: phone.trim(),
                address: address.trim(),
            });
            // Server trả về cả mật khẩu đã mã hoá nên chỉ lấy các trường cần thiết
            dispatch(
                updateUser({
                    id: res.data.id,
                    name: res.data.name,
                    email: res.data.email,
                    phone: res.data.phone,
                    address: res.data.address,
                })
            );
            setProfileMsg({ type: 'success', text: 'Đã lưu thông tin cá nhân.' });
        } catch {
            setProfileMsg({ type: 'error', text: 'Không thể lưu thông tin, vui lòng thử lại.' });
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setPasswordMsg(null);

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordMsg({ type: 'error', text: 'Vui lòng điền đầy đủ các ô mật khẩu.' });
            return;
        }
        if (newPassword.length < 6) {
            setPasswordMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMsg({ type: 'error', text: 'Mật khẩu nhập lại không khớp.' });
            return;
        }
        if (newPassword === currentPassword) {
            setPasswordMsg({ type: 'error', text: 'Mật khẩu mới phải khác mật khẩu hiện tại.' });
            return;
        }

        setSavingPassword(true);
        try {
            // Xác minh mật khẩu hiện tại bằng cách thử đăng nhập (không đổi phiên hiện tại)
            await api.post('/login', { email: user.email, password: currentPassword });
        } catch (err) {
            setSavingPassword(false);
            if (axios.isAxiosError(err) && err.response) {
                setPasswordMsg({ type: 'error', text: 'Mật khẩu hiện tại không đúng.' });
            } else {
                setPasswordMsg({ type: 'error', text: 'Không thể kết nối tới máy chủ.' });
            }
            return;
        }

        try {
            await api.patch(`/users/${user.id}`, { password: newPassword });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setPasswordMsg({ type: 'success', text: 'Đổi mật khẩu thành công.' });
        } catch {
            setPasswordMsg({ type: 'error', text: 'Không thể đổi mật khẩu, vui lòng thử lại.' });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleDeleteAccount = async (e: FormEvent) => {
        e.preventDefault();
        setDeleteError(null);

        if (!deletePassword) {
            setDeleteError('Vui lòng nhập mật khẩu để xác nhận.');
            return;
        }

        setDeleting(true);
        try {
            // Xác minh mật khẩu trước khi xóa
            await api.post('/login', { email: user.email, password: deletePassword });
        } catch (err) {
            setDeleting(false);
            setDeleteError(
                axios.isAxiosError(err) && err.response
                    ? 'Mật khẩu không đúng.'
                    : 'Không thể kết nối tới máy chủ.'
            );
            return;
        }

        if (!window.confirm('Xóa tài khoản? Đơn hàng và đánh giá của bạn cũng bị xóa, không khôi phục được.')) {
            setDeleting(false);
            return;
        }

        try {
            // json-server tự xóa luôn các đơn hàng và đánh giá có userId này
            await api.delete(`/users/${user.id}`);
            dispatch(clearCart());
            dispatch(logout()); // ProtectedRoute sẽ chuyển về trang đăng nhập
        } catch {
            setDeleting(false);
            setDeleteError('Không thể xóa tài khoản, vui lòng thử lại.');
        }
    };

    const initial = user.name.trim().charAt(0).toUpperCase() || '?';

    return (
        <main className="container main-content">
            <h1 className="page-title" style={{ marginBottom: 24 }}>Thông tin tài khoản</h1>

            <div className="profile-layout">
                {/* Tóm tắt tài khoản */}
                <aside className="profile-summary">
                    <div className="profile-avatar" aria-hidden="true">{initial}</div>
                    <h2 className="profile-summary-name">{user.name}</h2>
                    <p className="profile-summary-email">{user.email}</p>

                    <div className="profile-stat">
                        <span>Đơn hàng đã đặt</span>
                        <strong>{orders ? orders.length : '...'}</strong>
                    </div>

                    <Link to="/don-hang" className="btn-outline profile-orders-link">
                        <i className="bi bi-receipt"></i> Xem đơn hàng
                    </Link>

                    <button
                        type="button"
                        className="btn-outline profile-orders-link"
                        onClick={() => setPanel(panel === 'password' ? 'info' : 'password')}
                    >
                        {panel === 'password' ? 'Quay lại thông tin' : 'Đổi mật khẩu'}
                    </button>

                    <button
                        type="button"
                        className="btn-outline profile-orders-link"
                        style={{ color: '#ef4444' }}
                        onClick={() => setPanel(panel === 'delete' ? 'info' : 'delete')}
                    >
                        {panel === 'delete' ? 'Quay lại thông tin' : 'Xóa tài khoản'}
                    </button>
                </aside>

                <div className="profile-forms">
                    {/* Form thông tin cá nhân */}
                    {panel === 'info' && (
                    <form className="profile-card" onSubmit={handleProfileSubmit}>
                        <h2 className="profile-card-title">Thông tin cá nhân</h2>

                        <label className="auth-field">
                            <span>Email</span>
                            <input type="email" value={user.email} disabled readOnly />
                        </label>

                        <label className="auth-field">
                            <span>Họ và tên</span>
                            <input
                                type="text"
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </label>

                        <label className="auth-field">
                            <span>Số điện thoại</span>
                            <input
                                type="tel"
                                placeholder="0901234567"
                                autoComplete="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </label>

                        <label className="auth-field">
                            <span>Địa chỉ nhận hàng</span>
                            <input
                                type="text"
                                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                                autoComplete="street-address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </label>

                        {profileMsg && (
                            <p className={profileMsg.type === 'success' ? 'profile-success' : 'auth-error'}>
                                {profileMsg.text}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="btn-primary profile-submit"
                            disabled={savingProfile || unchanged}
                        >
                            {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </form>
                    )}

                    {/* Form đổi mật khẩu */}
                    {panel === 'password' && (
                    <form className="profile-card" onSubmit={handlePasswordSubmit}>
                        <h2 className="profile-card-title">Đổi mật khẩu</h2>

                        <label className="auth-field">
                            <span>Mật khẩu hiện tại</span>
                            <PasswordInput
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                            />
                        </label>

                        <label className="auth-field">
                            <span>Mật khẩu mới</span>
                            <PasswordInput
                                placeholder="Ít nhất 6 ký tự"
                                autoComplete="new-password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </label>

                        <label className="auth-field">
                            <span>Nhập lại mật khẩu mới</span>
                            <PasswordInput
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </label>

                        {passwordMsg && (
                            <p className={passwordMsg.type === 'success' ? 'profile-success' : 'auth-error'}>
                                {passwordMsg.text}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="btn-primary profile-submit"
                            disabled={savingPassword}
                        >
                            {savingPassword ? 'Đang đổi...' : 'Đổi mật khẩu'}
                        </button>
                    </form>
                    )}

                    {/* Form xóa tài khoản */}
                    {panel === 'delete' && (
                    <form className="profile-card" onSubmit={handleDeleteAccount}>
                        <h2 className="profile-card-title">Xóa tài khoản</h2>
                        <p style={{ marginBottom: 12 }}>
                            Tài khoản, đơn hàng và đánh giá của bạn sẽ bị xóa vĩnh viễn.
                        </p>

                        <label className="auth-field">
                            <span>Nhập mật khẩu để xác nhận</span>
                            <PasswordInput
                                autoComplete="current-password"
                                value={deletePassword}
                                onChange={(e) => setDeletePassword(e.target.value)}
                            />
                        </label>

                        {deleteError && <p className="auth-error">{deleteError}</p>}

                        <button type="submit" className="remove-btn" disabled={deleting}>
                            {deleting ? 'Đang xóa...' : 'Xóa tài khoản'}
                        </button>
                    </form>
                    )}
                </div>
            </div>
        </main>
    );
}
