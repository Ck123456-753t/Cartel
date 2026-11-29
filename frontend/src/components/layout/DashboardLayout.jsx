import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar.jsx';
import { MobileNavigation } from './MobileNavigation.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../constants/roles.js';
export function DashboardLayout({ title, items }) {
  const [open, setOpen] = useState(false); const { user, logout } = useAuth();
  return <div className="dashboard-shell"><header className="dash-top"><button className="icon-button dash-menu" onClick={() => setOpen(!open)} aria-label="Toggle workspace menu">{open ? <X/> : <Menu/>}</button><Link className="brand" to="/"><span className="brand-mark">S</span><span>SHALLOM<small>SHOPS</small></span></Link><div className="dash-user"><span>{user?.name} · {ROLES[user?.role]}</span><button className="text-button" onClick={logout}>Sign out</button></div></header><div className="dash-body"><div className={open ? 'dash-sidebar open' : 'dash-sidebar'}><Sidebar items={items} title={title} onNavigate={() => setOpen(false)}/></div><main className="dash-content"><Outlet/></main></div><MobileNavigation/></div>;
}