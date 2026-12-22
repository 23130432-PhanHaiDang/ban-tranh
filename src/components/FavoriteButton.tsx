import { useFavorites } from '../hooks/useFavorites';

interface FavoriteButtonProps {
    paintingId: number;
    // true: nút có chữ (trang chi tiết); false: nút tròn đè lên ảnh (thẻ tranh)
    withLabel?: boolean;
}

export default function FavoriteButton({ paintingId, withLabel = false }: FavoriteButtonProps) {
    const { ids, toggle } = useFavorites();
    const active = ids.includes(paintingId);
    const label = active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích';

    return (
        <button
            type="button"
            className={`${withLabel ? 'favorite-inline' : 'favorite-btn'} ${active ? 'active' : ''}`}
            onClick={() => toggle(paintingId)}
            aria-label={label}
            title={label}
        >
            <i className={`bi ${active ? 'bi-heart-fill' : 'bi-heart'}`}></i>
            {withLabel && <span>{label}</span>}
        </button>
    );
}
