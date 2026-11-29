import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../../services/auth.service.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => { try { setUser(await authService.me()); } catch { authService.logout(); setUser(null); } finally { setLoading(false); } }, []);
  useEffect(() => { if (localStorage.getItem('shallom_token')) refresh(); else setLoading(false); }, [refresh]);
  const value = useMemo(() => ({ user, loading, async login(body) { const result = await authService.login(body); setUser(result.user); return result.user; }, async adminLogin(body) { const result = await authService.adminLogin(body); setUser(result.user); return result.user; }, async register(body) { const result = await authService.register(body); setUser(result.user); return result.user; }, logout() { authService.logout(); setUser(null); }, setUser, refresh }), [user, loading, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuthContext = () => useContext(AuthContext);