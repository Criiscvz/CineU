import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const platformDefault = Platform.select({
  web: 'http://localhost:3000/api',
  android: 'http://10.0.2.2:3000/api',
  default: 'http://localhost:3000/api',
});

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || platformDefault!).replace(/\/$/, '');
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

export const tokenStore = {
  get: () => SecureStore.getItemAsync('cineu_token'),
  set: (token: string) => SecureStore.setItemAsync('cineu_token', token),
  remove: () => SecureStore.deleteItemAsync('cineu_token'),
};

export const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response) {
      return Promise.reject(new Error(error.response.data?.message || `Error del servidor (${error.response.status})`));
    }
    if (error.request) {
      return Promise.reject(new Error(`No se pudo conectar con CineU en ${API_URL}. Verifica que el backend esté encendido y que el teléfono use la misma red Wi-Fi.`));
    }
    return Promise.reject(new Error('No fue posible preparar la solicitud. Inténtalo nuevamente.'));
  },
);

export function buildImageUrl(value?: string | null) {
  if (!value) return value;
  if (/^https?:\/\//i.test(value) || value.startsWith('file:')) return value;
  return `${API_ORIGIN}${value.startsWith('/') ? value : `/${value}`}`;
}

export const getImageUrl = buildImageUrl;
export const toAbsoluteUrl = buildImageUrl;

export async function uploadMultipart<T>(
  path: string,
  fields: Record<string, unknown>,
  file?: { uri: string; name: string; type: string },
  method: 'post' | 'put' = 'post',
) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') form.append(key, String(value));
  });
  if (file) form.append('image', file as any);

  const response = await api.request<T>({
    url: path,
    method,
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
