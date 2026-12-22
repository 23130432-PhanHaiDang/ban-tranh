import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import type { RootState } from '../Store';

interface FavoriteButtonProps {
    paintingId: number;
    // true: nút có chữ (trang chi tiết); false: nút tròn đè lên ảnh (thẻ tranh)
    withLabel?: boolean;
}

export default function FavoriteButton({ paintingId, withLabel = false }: FavoriteButtonProps) {
    const { ids, toggle } = useFavorites();
    const token = useSelector((state: RootState) => state.auth.token);
    const navigate = useNavigate();
    const location = useLocation();
    // Chưa đăng nhập thì tim luôn để trống
    const active = Boolean(token) && ids.includes(paintingId);
    const label = active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích';

    const handleClick = () => {
        if (!token) {
            // Đăng nhập xong sẽ quay lại đúng trang đang xem
            navigate('/dang-nhap', { state: { from: location } });
            return;
        }
        toggle(paintingId);
    };

    return (
        <button
            type="button"
            className={`${withLabel ? 'favorite-inline' : 'favorite-btn'} ${active ? 'active' : ''}`}
            onClick={handleClick}
            aria-label={label}
            title={label}
        >
            <i className={`bi ${active ? 'bi-heart-fill' : 'bi-heart'}`}></i>
            {withLabel && <span>{label}</span>}
        </button>
    );
}
