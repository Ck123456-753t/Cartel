import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, download } from '../../services/api.js';
import { productsService } from '../../services/products.service.js';
import { ordersService } from '../../services/orders.service.js';
import { PageHeading, Notice, ComingSoon } from '../../components/common/PageState.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Button } from '../../components/common/Button.jsx';
import { ImageUploader } from '../../components/common/ImageUploader.jsx';
import { useToast } from '../../components/common/useToast.js';
import { money, humanize, dateTime } from '../../utils/format.js';

export function AdminDashboard() {
  const [data,setData]=useState(null); const [error,setError]=useState('');
  useEffect(()=>{api('/admin/dashboard').then(setData).catch(e=>setError(e.message))},[]);
  return <><PageHeading eyebrow="LIVE BUSINESS RECORDS" title="Business at a glance" description="Database-derived figures only. Revenue is paid sales, not profit."/><div className="metric-grid">{data&&<><Metric label="Active products" value={data.products}/><Metric label="Customers" value={data.activeCustomers}/><Metric label="Low stock" value={data.lowStockProducts}/><Metric label="Pending payments" value={data.pendingPayments}/>{data.orders.map(x=><Metric key={x._id} label={`${humanize(x._id)} orders`} value={`${x.count} · ${money(x.revenue)} paid`}/>)}</>}</div>{error&&<Notice tone="error">{error}</Notice>}<div className="actions"><Link className="button primary" to="/admin/products">Manage products</Link><Link className="button secondary" to="/admin/orders">View orders</Link></div></>;
}
function Metric({label,value}) { return <article className="metric-card"><span>{label}</span><strong>{value}</strong></article>; }

export function AdminProducts() {
  const [items,setItems]=useState([]); const [error,setError]=useState(''); const toast=useToast();
  const [images,setImages]=useState([]); const [uploading,setUploading]=useState(false);
  const load=()=>productsService.list({limit:100}).then(d=>setItems(d.items)).catch(e=>setError(e.message)); useEffect(()=>{load()},[]);
  async function submit(e){e.preventDefault();if(uploading)return;const f=new FormData(e.currentTarget);const imageUrl=String(f.get('image')||'').trim();const body={name:f.get('name'),sku:f.get('sku'),description:f.get('description'),price:Number(f.get('price')),stock:Number(f.get('stock')),featured:f.has('featured'),images:[...images,...(imageUrl?[imageUrl]:[])]};if(f.get('salePrice'))body.salePrice=Number(f.get('salePrice'));try{await productsService.create(body);e.currentTarget.reset();setImages([]);toast('Product added to the live catalogue.');load()}catch(e){setError(e.message)}}
  async function archive(id){try{await productsService.archive(id);toast('Product archived.');load()}catch(e){setError(e.message)}}
  return <><PageHeading title="Product catalogue" description="These records come from the live product database."/><details className="form-card"><summary>Add product</summary><form className="form-stack" onSubmit={submit}>{[['name','Name'],['sku','SKU'],['description','Description'],['price','Price (KES)'],['salePrice','Sale price (optional)'],['stock','Stock'],['image','Image URL (optional)']].map(([k,l])=><label key={k}>{l}<input name={k} required={!['salePrice','image'].includes(k)} type={['price','salePrice','stock'].includes(k)?'number':'text'} min={['price','salePrice','stock'].includes(k)?0:undefined}/></label>)}<label className="check-label"><input type="checkbox" name="featured"/> Featured product</label><ImageUploader images={images} onChange={setImages} onUploadingChange={setUploading}/><Button disabled={uploading}>{uploading?'Uploading images…':'Save product'}</Button></form></details>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={items} columns={[{key:'name',label:'Product'},{key:'sku',label:'SKU'},{key:'price',label:'Price',render:p=>money(p.salePrice??p.price)},{key:'stock',label:'Stock'},{key:'active',label:'Status',render:p=>p.active?'Active':'Archived'},{key:'_id',label:'Action',render:p=><button className="text-button danger" onClick={()=>archive(p._id)}>Archive</button>} ]}/></>;
}

export function AdminOrders() {
  const [items,setItems]=useState([]); const [error,setError]=useState(''); const toast=useToast(); const load=()=>ordersService.list().then(setItems).catch(e=>setError(e.message)); useEffect(()=>{load()},[]);
  async function advance(order,status){try{await ordersService.setStatus(order._id,status);toast('Order status updated.');load()}catch(e){setError(e.message)}}
  return <><PageHeading title="Order management"/><Notice>Only valid server-side order transitions are accepted.</Notice>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={items} columns={[{key:'orderNumber',label:'Order'},{key:'customer',label:'Customer',render:o=>o.customer?.name},{key:'status',label:'Status',render:o=>humanize(o.status)},{key:'total',label:'Total',render:o=>money(o.total)},{key:'createdAt',label:'Created',render:o=>dateTime(o.createdAt)},{key:'_id',label:'Next step',render:o=>{const next={paid:'processing',processing:'packed',packed:'ready_for_dispatch'}[o.status];return next?<button className="text-button" onClick={()=>advance(o,next)}>{humanize(next)}</button>:'—'}}]}/></>;
}

export function AdminCustomers() {
  const [users,setUsers]=useState([]);const[error,setError]=useState('');useEffect(()=>{api('/admin/users').then(setUsers).catch(e=>setError(e.message))},[]);
  return <><PageHeading title="Customers and team" description="Access is restricted by your administrator role."/>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={users} columns={[{key:'name',label:'Name'},{key:'email',label:'Email'},{key:'phone',label:'Phone'},{key:'role',label:'Role',render:u=>humanize(u.role)},{key:'active',label:'Status',render:u=>u.active?'Active':'Disabled'}]}/></>;
}

export function AdminInventory() {
  const[items,setItems]=useState([]);const[error,setError]=useState('');const toast=useToast();const load=()=>api('/inventory/movements').then(setItems).catch(e=>setError(e.message));useEffect(()=>{load()},[]);
  async function adjust(e){e.preventDefault();const f=new FormData(e.currentTarget);try{await api(`/inventory/${f.get('productId')}/adjust`,{method:'POST',body:JSON.stringify({quantity:Number(f.get('quantity')),note:f.get('note')})});toast('Stock adjusted.');e.currentTarget.reset();load()}catch(e){setError(e.message)}}
  return <><PageHeading title="Inventory movements"/><form className="inline-form" onSubmit={adjust}><label>Product ID<input name="productId" required/></label><label>Adjustment (+/-)<input name="quantity" type="number" required/></label><label>Reason<input name="note" required/></label><Button>Adjust stock</Button></form>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={items} columns={[{key:'createdAt',label:'Date',render:x=>dateTime(x.createdAt)},{key:'product',label:'Product',render:x=>x.product?.name},{key:'type',label:'Type'},{key:'quantity',label:'Change'},{key:'actor',label:'By',render:x=>x.actor?.name}]}/></>;
}

export function AdminReports(){const[error,setError]=useState('');return <><PageHeading title="Sales report" description="Paid order revenue; not profit."/><Button onClick={()=>download('/admin/reports/sales.csv','shallom-sales.csv').catch(e=>setError(e.message))}>Download sales CSV</Button>{error&&<Notice tone="error">{error}</Notice>}<Notice>Report date range defaults to the last 30 days. Expense and profit reports are not implemented.</Notice></>}
export function AdminSettings(){const[items,setItems]=useState([]);const[error,setError]=useState('');useEffect(()=>{api('/admin/settings').then(setItems).catch(e=>setError(e.message))},[]);return <><PageHeading title="System settings" description="Owner permissions are required to edit these settings."/>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={items} columns={[{key:'key',label:'Setting'},{key:'value',label:'Current value',render:x=>JSON.stringify(x.value)}]}/></>}
export function AdminCategories(){return <ComingSoon title="Category management" backend="Category creation API exists; category edit/archive UI and APIs are incomplete."/>}
export function AdminDeliveries(){return <ComingSoon title="Delivery operations" backend="Rider assignment API exists, but admin delivery maps, an assignment queue, zones, and fee configuration are incomplete."/>}
export function AdminSupport(){const[tickets,setTickets]=useState([]);const[error,setError]=useState('');useEffect(()=>{api('/support/tickets').then(setTickets).catch(e=>setError(e.message))},[]);return <><PageHeading title="Support tickets"/>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={tickets} columns={[{key:'subject',label:'Subject'},{key:'customer',label:'Customer',render:t=>t.customer?.name||'Customer'},{key:'priority',label:'Priority'},{key:'status',label:'Status',render:t=>humanize(t.status)}]}/></>}
export function AdminPayments(){const[data,setData]=useState([]);const[error,setError]=useState('');useEffect(()=>{api('/payments').then(setData).catch(e=>setError(e.message))},[]);return <><PageHeading title="Payments"/><Notice tone="warning">No provider is connected. Do not represent pending records as collected funds.</Notice>{error&&<Notice tone="error">{error}</Notice>}<DataTable rows={data} columns={[{key:'createdAt',label:'Date',render:p=>dateTime(p.createdAt)},{key:'provider',label:'Method'},{key:'amount',label:'Amount',render:p=>money(p.amount)},{key:'status',label:'Status'}]}/></>}
export const AdminUnavailable=({title})=><ComingSoon title={title} backend="This module has no corresponding persisted domain APIs yet; no sample data is shown."/>;