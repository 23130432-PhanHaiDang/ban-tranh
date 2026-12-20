import { useState, type InputHTMLAttributes } from 'react';

// Ô nhập mật khẩu có nút con mắt để hiện / ẩn mật khẩu
export default function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="password-wrap">
            <input {...props} type={visible ? 'text' : 'password'} />
            <button
                type="button"
                className="password-toggle"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
                <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`}></i>
            </button>
        </div>
    );
}
