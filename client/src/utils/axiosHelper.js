import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveAssetUrl = (assetPath) => {
    if (!assetPath) return '';
    if (assetPath.startsWith('http://') || assetPath.startsWith('https://') || assetPath.startsWith('//') || assetPath.startsWith('blob:') || assetPath.startsWith('data:')) {
        return assetPath;
    }
    const cleanPath = assetPath.replace(/^\/+/, '');
    if (cleanPath.startsWith('uploads/')) {
        return SERVER_BASE_URL ? `${SERVER_BASE_URL}/${cleanPath}` : `/${cleanPath}`;
    }
    return `https://${cleanPath}`;
};

const instance = axios.create({
    baseURL: API_BASE_URL,
});

instance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default instance;
