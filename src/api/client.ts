import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';

export const publicApi = axios.create({ baseURL });

export function createAdminApi(username: string, password: string) {
  return axios.create({
    baseURL,
    auth: { username, password },
  });
}

export function getStoredAuth(): { username: string; password: string } | null {
  const raw = sessionStorage.getItem('adminAuth');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function storeAuth(username: string, password: string) {
  sessionStorage.setItem('adminAuth', JSON.stringify({ username, password }));
}

export function clearAuth() {
  sessionStorage.removeItem('adminAuth');
}

export function getAdminApi() {
  const auth = getStoredAuth();
  if (!auth) throw new Error('Not authenticated');
  return createAdminApi(auth.username, auth.password);
}
