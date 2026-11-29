import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { money } from '../../utils/format.js';
export function ProductCard({ product, onAdd }) {
  const price = product.salePrice ?? product.price;
  return <article className="product-card"><Link className="product-image" to={`/product/${product.slug || product._id}`}>
    {product.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy"/> : <span className="product-placeholder">{product.name?.slice(0,1)}</span>}
    {(product.salePrice || product.featured) && <span className="badge">{product.salePrice ? 'Special offer' : 'Staff pick'}</span>}
    <span className="wishlist-mark" aria-hidden="true"><Heart size={17}/></span>
  </Link><div className="product-info"><p className="product-category">{product.category?.name || 'Thoughtfully chosen'}</p><Link to={`/product/${product.slug || product._id}`}><h3>{product.name}</h3></Link>
    <div className="product-rating">{product.ratingCount ? <><Star size={13} fill="currentColor"/> {Number(product.ratingAverage).toFixed(1)} <span>({product.ratingCount})</span></> : 'A new find'}</div>
    <div className="product-price">{product.salePrice != null && <s>{money(product.price)}</s>} {money(price)}</div>
    <p className="stock-note">{product.stock > 0 ? (product.stock <= product.lowStockThreshold ? 'Going quickly' : 'Ready for you') : 'Currently out of stock'}</p>
    <button className="product-add" disabled={!product.stock} onClick={() => onAdd(product)}><ShoppingBag size={14}/>{product.stock ? 'Add to bag' : 'Out of stock'}</button>
  </div></article>;
}