import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../../services/api.js';
const Context = createContext(null);
export function NotificationProvider({ children }) {
  const [notice, setNotice] = useState(''); const [items, setItems] = useState([]);
  const refresh = useCallback(async () => { if (localStorage.getItem('shallom_token')) setItems(await api('/notifications')); }, []);
  const value = useMemo(() => ({ notice, items, unread: items.filter(item => !item.readAt).length, notify: setNotice, refresh }), [notice, items, refresh]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useNotificationContext = () => useContext(Context);