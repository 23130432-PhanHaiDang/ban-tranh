import { useEffect, useMemo, useRef, useState } from 'react';
import '../css/province-select.css';

interface Props {
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
}

// Bỏ dấu tiếng Việt để gõ "ha noi" vẫn tìm ra "Hà Nội"
const normalize = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();

export default function ProvinceSelect({
    value,
    onChange,
    options,
    placeholder = '-- Chọn tỉnh / thành phố --',
}: Props) {
    const [open, setOpen] = useState(false);
    const [keyword, setKeyword] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const filtered = useMemo(() => {
        const k = normalize(keyword.trim());
        return k ? options.filter((o) => normalize(o).includes(k)) : options;
    }, [keyword, options]);

    // Bấm ra ngoài thì đóng danh sách
    useEffect(() => {
        if (!open) return;
        const handleClick = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    // Mở ra thì focus vào ô tìm kiếm
    useEffect(() => {
        if (open) searchRef.current?.focus();
    }, [open]);

    // Giữ mục đang chọn (bằng phím mũi tên) luôn nằm trong vùng nhìn thấy
    useEffect(() => {
        if (!open) return;
        const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
        el?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, open]);

    const toggle = () => {
        if (open) {
            setOpen(false);
            return;
        }
        setKeyword('');
        const idx = options.indexOf(value);
        setActiveIndex(idx >= 0 ? idx : 0);
        setOpen(true);
    };

    const select = (province: string) => {
        onChange(province);
        setOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setOpen(false);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filtered[activeIndex]) select(filtered[activeIndex]);
        }
    };

    return (
        <div className="province-select" ref={rootRef} onKeyDown={handleKeyDown}>
            <button
                type="button"
                className={`province-trigger${open ? ' open' : ''}`}
                onClick={toggle}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className={value ? '' : 'province-placeholder'}>{value || placeholder}</span>
                <i className={`bi bi-chevron-down chevron${open ? ' open' : ''}`}></i>
            </button>

            {open && (
                <div className="province-dropdown">
                    <input
                        ref={searchRef}
                        type="text"
                        className="province-search"
                        placeholder="Tìm tỉnh / thành phố..."
                        value={keyword}
                        onChange={(e) => {
                            setKeyword(e.target.value);
                            setActiveIndex(0);
                        }}
                    />
                    <ul className="province-list" role="listbox" ref={listRef}>
                        {filtered.length === 0 && (
                            <li className="province-empty">Không tìm thấy kết quả</li>
                        )}
                        {filtered.map((province, index) => (
                            <li
                                key={province}
                                role="option"
                                aria-selected={province === value}
                                className={
                                    'province-option' +
                                    (province === value ? ' selected' : '') +
                                    (index === activeIndex ? ' active' : '')
                                }
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => select(province)}
                            >
                                {province}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
