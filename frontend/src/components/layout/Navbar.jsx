import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { ADMIN_ROLES, STAFF_ROLES } from '../../constants/roles.js';
import { useCart } from '../../hooks/useCart.js';
export function Navbar() {
  const [open, setOpen] = useState(false); const { user } = useAuth(); const { count } = useCart();
  const accountPath = !user ? '/login' : ADMIN_ROLES.includes(user.role) ? '/admin' : user.role === 'owner' ? '/owner' : STAFF_ROLES.includes(user.role) ? user.role === 'rider' ? '/rider' : '/worker' : '/customer';
  return <><div className="announcement">A little joy for every day <span>·</span> Thoughtfully chosen, just for you</div><header className="site-header">
    <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X/> : <Menu/>}</button>
    <Link className="brand" to="/"><span className="brand-mark">S</span><span>SHALLOM<small>SHOPS</small></span></Link>
    <nav className={open ? 'main-nav open' : 'main-nav'}><NavLink to="/shop" onClick={() => setOpen(false)}>Shop</NavLink><NavLink to="/categories" onClick={() => setOpen(false)}>Collections</NavLink><NavLink to="/about" onClick={() => setOpen(false)}>Our story</NavLink><NavLink to="/contact" onClick={() => setOpen(false)}>Contact</NavLink></nav>
    <div className="header-actions"><Link className="icon-button" to="/search" aria-label="Search"><Search/></Link>{!user && <Link className="register-link" to="/register">Register</Link>}<Link className="icon-button account-link" to={accountPath} aria-label="Account"><UserRound/></Link><Link className="cart-button" to="/customer/cart"><ShoppingBag size={15}/> Bag <span>{count}</span></Link></div>
  </header></>;
}