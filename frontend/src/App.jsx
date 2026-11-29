import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AppRouter } from './app/router.jsx';
import { ToastHost } from './components/common/ToastHost.jsx';
import { ROLE_PORTALS, portalForRole } from './constants/roles.js';
import { useAuth } from './hooks/useAuth.js';

export default function App() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const portal = ROLE_PORTALS.find(item => item.loginPath === pathname) || portalForRole(user?.role);

  useEffect(() => {
    document.querySelector('link[rel="manifest"]')?.setAttribute('href', portal ? `/manifests/${portal.slug}.webmanifest` : '/manifest.webmanifest');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', portal?.themeColor || '#f5f3eb');
    document.title = portal ? `${portal.label} · Shallom Shops` : 'Shallom Shops';
  }, [portal]);

  return <><AppRouter /><ToastHost /></>;
}