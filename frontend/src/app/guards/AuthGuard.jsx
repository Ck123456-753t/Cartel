import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { Loader } from '../../components/common/Loader.jsx';
export function AuthGuard() { const { user, loading } = useAuth(); const location = useLocation(); if (loading) return <Loader label="Checking your account…" />; const loginPath = location.pathname.startsWith('/admin') ? '/admin/login' : '/login'; return user ? <Outlet /> : <Navigate to={loginPath} replace state={{ from: location.pathname }} />; }