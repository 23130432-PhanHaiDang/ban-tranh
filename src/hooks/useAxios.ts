import {useCallback, useEffect, useState} from 'react';
import axios from 'axios';
import {api} from '../api/client';

interface UseAxiosResult<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
    notFound: boolean; // true khi server trả 404 (ví dụ id không tồn tại)
    refetch: () => void;
}

/**
 * Hook GET dữ liệu từ json-server.
 * Ví dụ:
 *   const {data, loading, error} = useAxios<Painting[]>('/paintings', {category: 'phong-canh'});
 *   const {data: painting} = useAxios<Painting>(`/paintings/${id}`);
 */
export function useAxios<T>(url: string, params?: Record<string, string | number>): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    // Dùng chuỗi JSON làm dependency để tránh gọi lại API mỗi lần render
    const paramsKey = JSON.stringify(params ?? {});

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError(null);
        setNotFound(false);

        api.get<T>(url, {params: JSON.parse(paramsKey), signal: controller.signal})
            .then((res) => setData(res.data))
            .catch((err) => {
                if (axios.isCancel(err)) return; // request bị huỷ khi unmount / đổi url
                const is404 = axios.isAxiosError(err) && err.response?.status === 404;
                setNotFound(is404);
                setError(
                    is404
                        ? 'Không tìm thấy dữ liệu.'
                        : 'Không thể kết nối tới máy chủ. Hãy chắc chắn json-server đang chạy.'
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [url, paramsKey, reloadKey]);

    const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

    return {data, loading, error, notFound, refetch};
}
