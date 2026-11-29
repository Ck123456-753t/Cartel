import { Link } from 'react-router-dom';
import { Home, Search, ShoppingBag, UserRound } from 'lucide-react';
import { useCart } from '../../hooks/useCart.js';
export function MobileNavigation() { const { count } = useCart(); return <nav className="mobile-bottom"><Link to="/"><Home/><span>Home</span></Link><Link to="/shop"><Search/><span>Shop</span></Link><Link to="/customer/cart"><ShoppingBag/><span>Bag{count ? ` (${count})` : ''}</span></Link><Link to="/customer"><UserRound/><span>Account</span></Link></nav>; }