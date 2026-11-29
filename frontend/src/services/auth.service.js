import { api, setToken } from './api.js';
export const authService = {
  async login(body) { const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(body) }); setToken(result.token); return result; },
  async adminLogin(body) { const result = await api('/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }); setToken(result.token); return result; },
  async register(body) { const result = await api('/auth/register', { method: 'POST', body: JSON.stringify(body) }); setToken(result.token); return result; },
  async me() { return (await api('/auth/me')).user; }, logout() { setToken(null); },
};