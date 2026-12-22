import type { MouseEvent } from 'react';
import { useFavorites } from '../hooks/useFavorites';

interface FavoriteButtonProps {
    paintingId: number;
    // false: nút tròn chỉ có trái tim nằm trên thẻ tranh | true: nút có chữ ở trang chi tiết
    withLabel?: boolean;
}

export default function FavoriteButton({ paintingId, withLabel = false }: FavoriteButtonProps) {
    const { isFavorite, toggle } = useFavorites();
    const active = isFavorite(paintingId);

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
        // Phòng khi nút nằm trong thẻ <Link>: bấm tim không được mở trang chi tiết
        e.preventDefault();
        e.stopPropagation();
        toggle(paintingId);
    };

    const icon = <i className={`bi ${active ? 'bi-heart-fill' : 'bi-heart'}`}></i>;

    if (withLabel) {
        return (
            <button
                type="button"
                className={`favorite-inline${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={handleClick}
            >
                {icon} {active ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
            </button>
        );
    }

    const label = active ? 'Bỏ khỏi danh sách yêu thích' : 'Thêm vào danh sách yêu thích';

    return (
        <button
            type="button"
            className={`favorite-btn${active ? ' active' : ''}`}
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={handleClick}
        >
            {icon}
        </button>
    );
}
