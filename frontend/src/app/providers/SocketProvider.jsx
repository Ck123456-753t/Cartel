import { createContext, useContext } from 'react';
const Context = createContext({ connected: false, available: false });
export function SocketProvider({ children }) { return <Context.Provider value={{ connected: false, available: false }}>{children}</Context.Provider>; }
export const useSocketContext = () => useContext(Context);