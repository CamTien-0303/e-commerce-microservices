/**
 * API Gateway — mọi request REST đi qua cổng này (cùng như code trước).
 */
export const API_GATEWAY_BASE = 'http://localhost:8900/api';

/** Nối path vào base, ví dụ apiUrl('catalog/products') → http://localhost:8900/api/catalog/products */
export function apiUrl(path: string): string {
  const p = path.startsWith('/') ? path.slice(1) : path;
  return `${API_GATEWAY_BASE}/${p}`;
}
