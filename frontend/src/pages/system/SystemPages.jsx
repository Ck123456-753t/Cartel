import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { productsService } from '../../services/products.service.js';
import { api } from '../../services/api.js';
import { ProductCard } from '../../components/products/ProductCard.jsx';
import { PageHeading, AsyncState, Notice, ComingSoon } from '../../components/common/PageState.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { useCart } from '../../hooks/useCart.js';
import { useToast } from '../../components/common/useToast.js';
import { useAuth } from '../../hooks/useAuth.js';
import { humanize } from '../../utils/format.js';
import { STAFF_ROLES } from '../../constants/roles.js';

export function SearchPage(){const[params,setParams]=useSearchParams();const[value,setValue]=useState(params.get('q')||'');const[items,setItems]=useState([]);const[loading,setLoading]=useState(false);const[error,setError]=useState('');const{setQuantity}=useCart();const toast=useToast();useEffect(()=>{if(!value.trim()){setItems([]);return}setLoading(true);const t=setTimeout(()=>productsService.list({search:value,limit:24}).then(x=>setItems(x.items)).catch(e=>setError(e.message)).finally(()=>setLoading(false)),250);return()=>clearTimeout(t)},[value]);async function add(p){try{if(!localStorage.getItem('shallom_token'))return toast('Sign in to add items.');await setQuantity(p._id,1);toast('Added to bag.')}catch(e){toast(e.message)}}return <section className="section"><PageHeading title="Search the shop"/><SearchBar value={value} onChange={v=>{setValue(v);setParams(v?{q:v}:{})}} placeholder="What are you looking for?"/>{error&&<Notice tone="error">{error}</Notice>}{loading?<p>Searching…</p>:<div className="product-grid">{items.map(p=><ProductCard key={p._id} product={p} onAdd={add}/>)}</div>}{value&&!loading&&!items.length&&!error&&<p className="empty-state">No matching products were found.</p>}</section>}
export function SearchResults(){return <SearchPage/>}
export function Faq(){return <section className="section prose"><PageHeading title="Frequently asked questions"/><details><summary>How can I place an order?</summary><p>Sign in, add products to your bag and save a delivery address. Checkout remains disabled until a payment provider is integrated.</p></details><details><summary>Can I track a delivery?</summary><p>Order tracking is available to signed-in customers when a valid order exists.</p></details><details><summary>How do I get help?</summary><p>Use your customer support workspace to submit a support request.</p></details></section>}
export function NotFound(){return <section className="section prose"><h1>We couldn’t find that page.</h1><Link className="button primary" to="/">Back home</Link></section>}
export function Forbidden(){return <section className="section prose"><h1>That workspace is not available to this account.</h1><p>Contact the shop owner if you need your role updated.</p><Link to="/">Return to shop</Link></section>}
export function AccountProfile(){const{user,setUser}=useAuth();return <section><PageHeading title="Profile" description={`${user?.name} · ${user?.email}`}/><Notice>Profile name and phone editing are not implemented. Password changes are available in Settings.</Notice><p>Role: {humanize(user?.role)}</p></section>}
export function AdminRiders(){const[users,setUsers]=useState([]);const[error,setError]=useState('');useEffect(()=>{api('/admin/users?role=rider').then(setUsers).catch(e=>setError(e.message))},[]);return <><PageHeading title="Delivery riders"/><Notice>Rider account records only; shift, payroll, and performance features are not implemented.</Notice>{error&&<Notice tone="error">{error}</Notice>}<div className="record-list">{users.map(u=><div className="workspace-card" key={u._id}>{u.name}<span>{u.email} · {u.active?'Active':'Inactive'}</span></div>)}</div></>}
export function TrackingRedirect(){const{id}=useParams();return <Link to={`/customer/orders/${id}/track`}>Open tracking details</Link>}
export function Unsupported({title}){return <ComingSoon title={title} backend="The matching backend module has not been implemented; no test data or fake controls are shown."/>}
export { STAFF_ROLES };