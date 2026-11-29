import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
export function RoleGuard({ roles }) { const { user } = useAuth(); return user && roles.includes(user.role) ? <Outlet /> : <Navigate to="/forbidden" replace />; }