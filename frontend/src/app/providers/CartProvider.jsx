import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api.js';
import { useAuthContext } from './AuthProvider.jsx';
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const { user } = useAuthContext(); const [cart, setCart] = useState({ items: [] });
  const refresh = useCallback(async () => { if (!localStorage.getItem('shallom_token')) { setCart({ items: [] }); return; } try { setCart(await api('/cart')); } catch { setCart({ items: [] }); } }, []);
  useEffect(() => { refresh(); }, [refresh, user]);
  const value = useMemo(() => ({ cart, count: (cart.items || []).reduce((n, item) => n + item.quantity, 0), refresh, async setQuantity(productId, quantity) { setCart(await api('/cart/items', { method: 'PUT', body: JSON.stringify({ productId, quantity }) })); }, async clear() { await api('/cart', { method: 'DELETE' }); await refresh(); } }), [cart, refresh]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCartContext = () => useContext(CartContext);