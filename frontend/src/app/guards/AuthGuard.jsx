import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { Loader } from '../../components/common/Loader.jsx';
import { ROLE_PORTALS } from '../../constants/roles.js';

export function AuthGuard() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader label="Checking your account…" />;
  const firstSegment = location.pathname.split('/').filter(Boolean)[0];
  const portal = ROLE_PORTALS.find(item => item.slug === firstSegment);
  const loginPath = portal?.loginPath || (firstSegment === 'worker' ? '/support/login' : '/login');
  return user ? <Outlet /> : <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
}