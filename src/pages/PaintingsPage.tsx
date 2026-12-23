import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAxios } from '../hooks/useAxios';
import PaintingCard from '../components/PaintingCard';
import { categories, getCategory } from '../data/categories';
import { normalizeText } from '../utils/text';
import { getSalePrice } from '../utils/price';
import { getSizeGroup, SIZE_GROUPS, type SizeGroup } from '../utils/size';
import type { Painting } from '../types/painting';

type SortKey = 'default' | 'newest' | 'price-asc' | 'price-desc' | 'name';
type StatusKey = 'available' | 'soldout';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: 'default', label: 'Sắp xếp: Mặc định' },
    { value: 'newest', label: 'Mới nhất' },
    { value: 'price-asc', label: 'Giá: Thấp đến cao' },
    { value: 'price-desc', label: 'Giá: Cao đến thấp' },
    { value: 'name', label: 'Tên: A → Z' },
];

const STATUS_OPTIONS: { value: StatusKey; label: string }[] = [
    { value: 'available', label: 'Còn hàng' },
    { value: 'soldout', label: 'Hết hàng' },
];

// Các tham số URL của bộ lọc nâng cao
const ADVANCED_PARAMS = ['artist', 'material', 'yearFrom', 'yearTo', 'status', 'size', 'price'];

// Các khoảng giá (VNĐ); max để trống = không giới hạn
const PRICE_RANGES: { value: string; label: string; min: number; max?: number }[] = [
    { value: 'under-2', label: 'Dưới 2 triệu', min: 0, max: 2_000_000 },
    { value: '2-5', label: '2 - 5 triệu', min: 2_000_000, max: 5_000_000 },
    { value: '5-10', label: '5 - 10 triệu', min: 5_000_000, max: 10_000_000 },
    { value: 'over-10', label: 'Trên 10 triệu', min: 10_000_000 },
];

const inPriceRange = (price: number, range: (typeof PRICE_RANGES)[number]) =>
    price >= range.min && (range.max === undefined || price < range.max);

// Số tranh mỗi trang (9 = 3 hàng x 3 cột)
const PAGE_SIZE = 9;

// Danh sách số trang hiển thị: luôn có trang đầu, trang cuối và các trang quanh trang hiện tại
function getPageItems(current: number, total: number): (number | 'dots')[] {
    const pages = new Set([1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const items: (number | 'dots')[] = [];
    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) items.push('dots');
        items.push(page);
    });
    return items;
}

// Giá trị ?sort=... không hợp lệ thì quay về mặc định
function parseSort(value: string | null): SortKey {
    return SORT_OPTIONS.some((option) => option.value === value) ? (value as SortKey) : 'default';
}

// Một nhóm lọc ở thanh bên: tiêu đề có thể thu gọn + danh sách lựa chọn
function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <details className="side-group" open>
            <summary className="side-group-title">
                <span>{title}</span>
                <i className="bi bi-chevron-down chevron"></i>
            </summary>
            <div className="side-group-body">{children}</div>
        </details>
    );
}

// Một lựa chọn trong nhóm lọc (nhấn lần nữa vào lựa chọn đang chọn thì bỏ chọn)
function SideOption({
    label,
    count,
    active,
    radio = false,
    onClick,
}: {
    label: string;
    count?: number;
    active: boolean;
    radio?: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            className={`side-option ${active ? 'active' : ''}`}
            aria-pressed={active}
            onClick={onClick}
        >
            {radio && <span className="side-radio" aria-hidden="true"></span>}
            <span className="side-option-label">{label}</span>
            {count !== undefined && <span className="side-option-count">({count})</span>}
        </button>
    );
}

interface PaintingsPageProps {
    category?: string;
    title?: string;
}

export default function PaintingsPage({ category, title = 'Tất cả tranh' }: PaintingsPageProps) {
    const [searchParams, setSearchParams] = useSearchParams();

    // Lấy dữ liệu từ json-server
    const { data, loading, error, refetch } = useAxios<Painting[]>('/paintings');
    const paintings = data ?? [];

    // Bộ lọc và sắp xếp được lưu trên URL, ví dụ ?search=...&category=...&artist=...&sort=...
    const searchQuery = searchParams.get('search') || '';
    const sortOrder = parseSort(searchParams.get('sort'));

    // Trang danh mục (/phong-canh...) cố định theo prop; trang /tat-ca cho chọn bằng ?category=
    const categoryParam = searchParams.get('category') || '';
    const activeCategory = category ?? (getCategory(categoryParam) ? categoryParam : '');
    const canFilterByCategory = category === undefined;

    // Các lựa chọn của bộ lọc lấy từ chính dữ liệu, trong phạm vi thể loại đang xem
    const scopePaintings = activeCategory
        ? paintings.filter((item) => item.category === activeCategory)
        : paintings;
    const artists = [...new Set(scopePaintings.map((item) => item.artist))].sort((a, b) =>
        a.localeCompare(b, 'vi')
    );
    const materials = [...new Set(scopePaintings.map((item) => item.material))].sort((a, b) =>
        a.localeCompare(b, 'vi')
    );
    const years = [
        ...new Set(scopePaintings.map((item) => item.year).filter((y): y is number => y !== undefined)),
    ].sort((a, b) => a - b);

    // Đếm số tranh cho từng lựa chọn (hiển thị trong ngoặc như bantranh.com)
    const countWhere = (predicate: (item: Painting) => boolean) =>
        scopePaintings.filter(predicate).length;

    // Chỉ nhận giá trị trên URL nếu nó thật sự nằm trong danh sách lựa chọn
    const artistParam = searchParams.get('artist') || '';
    const materialParam = searchParams.get('material') || '';
    const statusParam = searchParams.get('status');
    const sizeParam = searchParams.get('size');
    const priceParam = searchParams.get('price');
    const yearFromParam = Number(searchParams.get('yearFrom'));
    const yearToParam = Number(searchParams.get('yearTo'));

    const activeArtist = artists.includes(artistParam) ? artistParam : '';
    const activeMaterial = materials.includes(materialParam) ? materialParam : '';
    const activeStatus = STATUS_OPTIONS.find((o) => o.value === statusParam)?.value ?? '';
    const activeSize = SIZE_GROUPS.find((o) => o.value === sizeParam)?.value ?? '';
    const activePriceRange = PRICE_RANGES.find((o) => o.value === priceParam);
    const activePrice = activePriceRange?.value ?? '';
    const yearFrom = years.includes(yearFromParam) ? yearFromParam : 0;
    const yearTo = years.includes(yearToParam) ? yearToParam : 0;

    // Số nhóm bộ lọc nâng cao đang bật (năm tính là 1 nhóm)
    const advancedCount =
        [activeArtist, activeMaterial, activeStatus, activeSize, activePrice].filter(Boolean).length +
        (yearFrom || yearTo ? 1 : 0);

    const updateParam = (key: string, value: string, replace = false) => {
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set(key, value);
        } else {
            next.delete(key);
        }
        // Đổi bộ lọc / sắp xếp thì quay về trang 1
        if (key !== 'page') next.delete('page');
        setSearchParams(next, { replace });
    };

    // Chọn lựa chọn đang bật thì bỏ chọn
    const toggleParam = (key: string, current: string, value: string) =>
        updateParam(key, current === value ? '' : value);

    const removeParams = (keys: string[]) => {
        const next = new URLSearchParams(searchParams);
        keys.forEach((key) => next.delete(key));
        next.delete('page');
        setSearchParams(next);
    };

    // Xóa mọi bộ lọc (giữ nguyên cách sắp xếp)
    const clearFilters = () => removeParams(['search', 'category', ...ADVANCED_PARAMS]);

    const hasFilters =
        searchQuery !== '' || (canFilterByCategory && activeCategory !== '') || advancedCount > 0;

    // 1. Lọc theo thể loại, từ khóa (không phân biệt dấu) và các bộ lọc nâng cao
    const keyword = normalizeText(searchQuery.trim());
    const filteredPaintings = paintings.filter((item) => {
        const matchCategory = activeCategory ? item.category === activeCategory : true;
        const matchSearch =
            keyword === '' ||
            normalizeText(item.title).includes(keyword) ||
            normalizeText(item.artist).includes(keyword);
        const matchArtist = !activeArtist || item.artist === activeArtist;
        const matchMaterial = !activeMaterial || item.material === activeMaterial;
        const matchYear =
            (!yearFrom && !yearTo) ||
            (item.year !== undefined &&
                (!yearFrom || item.year >= yearFrom) &&
                (!yearTo || item.year <= yearTo));
        const matchStatus =
            !activeStatus || (activeStatus === 'available' ? item.stock > 0 : item.stock <= 0);
        const matchSize = !activeSize || getSizeGroup(item.size) === (activeSize as SizeGroup);
        const matchPrice = !activePriceRange || inPriceRange(getSalePrice(item), activePriceRange);

        return (
            matchCategory &&
            matchSearch &&
            matchArtist &&
            matchMaterial &&
            matchYear &&
            matchStatus &&
            matchSize &&
            matchPrice
        );
    });

    // 2. Sắp xếp
    const sortedPaintings = [...filteredPaintings].sort((a, b) => {
        switch (sortOrder) {
            case 'price-asc':
                return getSalePrice(a) - getSalePrice(b);
            case 'price-desc':
                return getSalePrice(b) - getSalePrice(a);
            case 'newest':
                return b.id - a.id;
            case 'name':
                return a.title.localeCompare(b.title, 'vi');
            default:
                return 0;
        }
    });

    // 3. Phân trang: số trang lưu trên URL (?page=2), giá trị sai thì kẹp về trong khoảng hợp lệ
    const totalPages = Math.max(1, Math.ceil(sortedPaintings.length / PAGE_SIZE));
    const currentPage = Math.min(Math.max(1, Number(searchParams.get('page')) || 1), totalPages);
    const pagePaintings = sortedPaintings.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const goToPage = (page: number) => {
        updateParam('page', page === 1 ? '' : String(page));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return (
            <main className="container main-content empty-state">
                <p>Đang tải tranh...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container main-content empty-state">
                <p>{error}</p>
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={refetch}>
                    Thử lại
                </button>
            </main>
        );
    }

    return (
        <main className="container main-content">
            <div className="shop-layout">
                {/* ===== Thanh lọc bên trái ===== */}
                <aside className="shop-sidebar" aria-label="Bộ lọc tranh">
                    {hasFilters && (
                        <button type="button" className="side-clear" onClick={clearFilters}>
                            <i className="bi bi-x-circle"></i> Xóa tất cả bộ lọc
                        </button>
                    )}

                    {canFilterByCategory && (
                        <FilterGroup title="Danh mục">
                            <SideOption
                                label="Tất cả"
                                count={paintings.length}
                                active={activeCategory === ''}
                                radio
                                onClick={() => updateParam('category', '')}
                            />
                            {categories.map((cat) => (
                                <SideOption
                                    key={cat.slug}
                                    label={cat.name}
                                    count={paintings.filter((p) => p.category === cat.slug).length}
                                    active={activeCategory === cat.slug}
                                    radio
                                    onClick={() => toggleParam('category', activeCategory, cat.slug)}
                                />
                            ))}
                        </FilterGroup>
                    )}

                    <FilterGroup title="Tìm theo giá">
                        {PRICE_RANGES.map((range) => {
                            const count = countWhere((p) => inPriceRange(getSalePrice(p), range));
                            // Ẩn khoảng giá không có tranh nào (trừ khi đang được chọn)
                            if (count === 0 && activePrice !== range.value) return null;
                            return (
                                <SideOption
                                    key={range.value}
                                    label={range.label}
                                    count={count}
                                    active={activePrice === range.value}
                                    radio
                                    onClick={() => toggleParam('price', activePrice, range.value)}
                                />
                            );
                        })}
                    </FilterGroup>

                    <FilterGroup title="Chất liệu">
                        {materials.map((name) => (
                            <SideOption
                                key={name}
                                label={name}
                                count={countWhere((p) => p.material === name)}
                                active={activeMaterial === name}
                                radio
                                onClick={() => toggleParam('material', activeMaterial, name)}
                            />
                        ))}
                    </FilterGroup>

                    <FilterGroup title="Khổ tranh">
                        {SIZE_GROUPS.map((option) => (
                            <SideOption
                                key={option.value}
                                label={option.label}
                                count={countWhere(
                                    (p) => getSizeGroup(p.size) === (option.value as SizeGroup)
                                )}
                                active={activeSize === option.value}
                                radio
                                onClick={() => toggleParam('size', activeSize, option.value)}
                            />
                        ))}
                    </FilterGroup>

                    <FilterGroup title="Tình trạng">
                        {STATUS_OPTIONS.map((option) => (
                            <SideOption
                                key={option.value}
                                label={option.label}
                                count={countWhere((p) =>
                                    option.value === 'available' ? p.stock > 0 : p.stock <= 0
                                )}
                                active={activeStatus === option.value}
                                radio
                                onClick={() => toggleParam('status', activeStatus, option.value)}
                            />
                        ))}
                    </FilterGroup>

                    <FilterGroup title="Họa sĩ">
                        {artists.map((name) => (
                            <SideOption
                                key={name}
                                label={name}
                                count={countWhere((p) => p.artist === name)}
                                active={activeArtist === name}
                                radio
                                onClick={() => toggleParam('artist', activeArtist, name)}
                            />
                        ))}
                    </FilterGroup>

                    <FilterGroup title="Năm sáng tác">
                        <div className="side-year">
                            <select
                                className="sort-select"
                                aria-label="Sáng tác từ năm"
                                value={yearFrom || ''}
                                onChange={(e) => updateParam('yearFrom', e.target.value)}
                            >
                                <option value="">Từ năm</option>
                                {years
                                    .filter((year) => !yearTo || year <= yearTo)
                                    .map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                            </select>
                            <span>–</span>
                            <select
                                className="sort-select"
                                aria-label="Đến năm"
                                value={yearTo || ''}
                                onChange={(e) => updateParam('yearTo', e.target.value)}
                            >
                                <option value="">Đến năm</option>
                                {years
                                    .filter((year) => !yearFrom || year >= yearFrom)
                                    .map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </FilterGroup>
                </aside>

                {/* ===== Nội dung bên phải ===== */}
                <section className="shop-main">
                    <div className="page-header">
                        <div>
                            <h1 className="page-title">{title}</h1>
                            <p className="page-subtitle">
                                Tìm thấy <strong>{sortedPaintings.length}</strong> bức tranh
                                {searchQuery && (
                                    <>
                                        {' '}cho từ khóa "<strong>{searchQuery}</strong>"{' '}
                                        <button
                                            className="clear-search"
                                            onClick={() => updateParam('search', '')}
                                        >
                                            (Xóa tìm kiếm)
                                        </button>
                                    </>
                                )}
                            </p>
                        </div>

                        <select
                            className="sort-select"
                            aria-label="Sắp xếp tranh"
                            value={sortOrder}
                            onChange={(e) =>
                                updateParam('sort', e.target.value === 'default' ? '' : e.target.value, true)
                            }
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {sortedPaintings.length === 0 ? (
                        <div className="empty-state">
                            <p>Không tìm thấy bức tranh nào phù hợp.</p>
                            {hasFilters && (
                                <button
                                    className="btn-primary"
                                    style={{ marginTop: 16 }}
                                    onClick={clearFilters}
                                >
                                    Xóa bộ lọc
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="painting-grid">
                                {pagePaintings.map((item) => (
                                    <PaintingCard key={item.id} painting={item} showAddToCart />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <nav className="pagination" aria-label="Phân trang">
                                    <button
                                        type="button"
                                        className="page-btn"
                                        disabled={currentPage === 1}
                                        aria-label="Trang trước"
                                        onClick={() => goToPage(currentPage - 1)}
                                    >
                                        <i className="bi bi-chevron-left"></i>
                                    </button>

                                    {getPageItems(currentPage, totalPages).map((item, index) =>
                                        item === 'dots' ? (
                                            <span key={`dots-${index}`} className="page-dots">
                                                …
                                            </span>
                                        ) : (
                                            <button
                                                key={item}
                                                type="button"
                                                className={`page-btn ${item === currentPage ? 'active' : ''}`}
                                                aria-label={`Trang ${item}`}
                                                aria-current={item === currentPage ? 'page' : undefined}
                                                onClick={() => goToPage(item)}
                                            >
                                                {item}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className="page-btn"
                                        disabled={currentPage === totalPages}
                                        aria-label="Trang sau"
                                        onClick={() => goToPage(currentPage + 1)}
                                    >
                                        <i className="bi bi-chevron-right"></i>
                                    </button>
                                </nav>
                            )}
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
