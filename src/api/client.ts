import axios from 'axios';

// Địa chỉ json-server. Có thể đổi bằng biến môi trường VITE_API_URL trong file .env
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
    timeout: 10000,
});
