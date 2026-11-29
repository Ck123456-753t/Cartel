import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { DashboardLayout } from '../components/layout/DashboardLayout.jsx';
import { AuthGuard } from './guards/AuthGuard.jsx';
import { RoleGuard } from './guards/RoleGuard.jsx';
import { ROLE_PORTALS, WORKER_ROLES, ADMIN_ROLES } from '../constants/roles.js';
import { Home, Shop, Categories, CategoryProducts, CollectionPage, ProductDetails, About, Contact } from '../pages/storefront/StorefrontPages.jsx';
import { Login, RoleLogin, Register, ForgotPassword, ResetPassword, VerifyAccount, LegalPage } from '../pages/auth/AuthPages.jsx';
import { CustomerDashboard, Orders, OrderDetails, TrackOrder, Addresses, Cart, Checkout, Payments, Wishlist, Reviews, Receipts, Support, Settings } from '../pages/customer/CustomerPages.jsx';
import { WorkerDashboard, WorkerTasks, TaskDetails, Attendance, GPSCheckIn, Shifts, LeaveRequests, Performance } from '../pages/worker/WorkerPages.jsx';
import { RiderDashboard, Assignments, DeliveryDetails, LiveLocation, NavigationPage, ProofOfDelivery, FailedDelivery, History, RiderProfile } from '../pages/rider/RiderPages.jsx';
import { AdminDashboard, AdminProducts, AdminOrders, AdminCustomers, AdminInventory, AdminReports, AdminSettings, AdminCategories, AdminDeliveries, AdminSupport, AdminPayments, AdminUnavailable } from '../pages/admin/AdminPages.jsx';
import { OwnerDashboard, Administrators, Permissions, FinancialOverview, SystemHealth, AuditLogs, SecurityEvents, Integrations, SystemSettings } from '../pages/owner/OwnerPages.jsx';
import { SearchPage, Faq, NotFound, Forbidden, AccountProfile, AdminRiders, Unsupported } from '../pages/system/SystemPages.jsx';

function StoreLayout(){return <><Navbar/><main><Outlet/></main><Footer/></>}
const customerNav=[{to:'/customer',label:'Overview',icon:'dashboard',end:true},{to:'/customer/profile',label:'Profile',icon:'customers'},{to:'/customer/addresses',label:'Addresses',icon:'customers'},{to:'/customer/cart',label:'Shopping bag',icon:'cart'},{to:'/customer/orders',label:'Orders',icon:'orders'},{to:'/customer/wishlist',label:'Wishlist',icon:'products'},{to:'/customer/payments',label:'Payments',icon:'reports'},{to:'/customer/reviews',label:'Reviews',icon:'products'},{to:'/customer/receipts',label:'Receipts',icon:'orders'},{to:'/customer/support',label:'Support',icon:'customers'},{to:'/customer/settings',label:'Security',icon:'settings'}];
const workerNav=[{to:'/worker',label:'Overview',icon:'dashboard',end:true},{to:'/worker/tasks',label:'My tasks',icon:'orders'},{to:'/worker/attendance',label:'Attendance',icon:'reports'},{to:'/worker/gps-check-in',label:'GPS check-in',icon:'deliveries'},{to:'/worker/shifts',label:'Shifts',icon:'orders'},{to:'/worker/leave',label:'Leave requests',icon:'customers'},{to:'/worker/performance',label:'Performance',icon:'reports'}];
const riderNav=[{to:'/rider',label:'Overview',icon:'dashboard',end:true},{to:'/rider/assignments',label:'Assignments',icon:'deliveries'},{to:'/rider/history',label:'History',icon:'orders'},{to:'/rider/profile',label:'Profile',icon:'customers'}];
const adminNav=[{to:'/admin',label:'Overview',icon:'dashboard',end:true},{to:'/admin/products',label:'Products',icon:'products'},{to:'/admin/categories',label:'Categories',icon:'products'},{to:'/admin/orders',label:'Orders',icon:'orders'},{to:'/admin/customers',label:'Customers & team',icon:'customers'},{to:'/admin/inventory',label:'Inventory',icon:'inventory'},{to:'/admin/warehouses',label:'Warehouses',icon:'inventory'},{to:'/admin/suppliers',label:'Suppliers',icon:'customers'},{to:'/admin/deliveries',label:'Deliveries',icon:'deliveries'},{to:'/admin/riders',label:'Riders',icon:'customers'},{to:'/admin/workforce',label:'Workforce',icon:'customers'},{to:'/admin/finance',label:'Payments',icon:'reports'},{to:'/admin/marketing',label:'Marketing',icon:'products'},{to:'/admin/support',label:'Support',icon:'customers'},{to:'/admin/analytics',label:'Analytics & reports',icon:'reports'},{to:'/admin/settings',label:'Settings',icon:'settings'}];
const ownerNav=[{to:'/owner',label:'Overview',icon:'dashboard',end:true},{to:'/owner/administrators',label:'Administrators',icon:'customers'},{to:'/owner/permissions',label:'Permissions',icon:'shield'},{to:'/owner/financial',label:'Financial overview',icon:'reports'},{to:'/owner/system-health',label:'System health',icon:'reports'},{to:'/owner/audit-logs',label:'Audit logs',icon:'shield'},{to:'/owner/security-events',label:'Security events',icon:'shield'},{to:'/owner/integrations',label:'Integrations',icon:'settings'},{to:'/owner/settings',label:'System settings',icon:'settings'}];
function Workspace({title,items,children}){return <DashboardLayout title={title} items={items}>{children}</DashboardLayout>}
function CustomerLayout(){return <Workspace title="My account" items={customerNav}/>}
function WorkerLayout(){return <Workspace title="Team workspace" items={workerNav}/>}
function RiderLayout(){return <Workspace title="Rider workspace" items={riderNav}/>}
function AdminLayout(){return <Workspace title="Administration" items={adminNav}/>}
function OwnerLayout(){return <Workspace title="Owner controls" items={ownerNav}/>}

export function AppRouter(){return <Routes>
  {ROLE_PORTALS.map(portal => <Route key={portal.role} path={portal.loginPath.slice(1)} element={<RoleLogin role={portal.role}/>}/>)}
  <Route element={<StoreLayout/>}>
    <Route index element={<Home/>}/><Route path="shop" element={<Shop/>}/><Route path="categories" element={<Categories/>}/><Route path="categories/:categoryId" element={<CategoryProducts/>}/>
    <Route path="featured" element={<CollectionPage type="featured"/>}/><Route path="best-sellers" element={<CollectionPage type="best"/>}/><Route path="new-arrivals" element={<CollectionPage type="new"/>}/><Route path="offers" element={<CollectionPage type="offers"/>}/>
    <Route path="product/:id" element={<ProductDetails/>}/><Route path="search" element={<SearchPage/>}/><Route path="about" element={<About/>}/><Route path="contact" element={<Contact/>}/><Route path="faq" element={<Faq/>}/>
    <Route path="privacy" element={<LegalPage kind="privacy"/>}/><Route path="terms" element={<LegalPage kind="terms"/>}/><Route path="delivery-policy" element={<LegalPage kind="delivery"/>}/>
    <Route path="login" element={<Login/>}/><Route path="register" element={<Register/>}/><Route path="forgot-password" element={<ForgotPassword/>}/><Route path="reset-password" element={<ResetPassword/>}/><Route path="verify-account" element={<VerifyAccount/>}/>
    <Route path="forbidden" element={<Forbidden/>}/><Route path="*" element={<NotFound/>}/>
  </Route>
  <Route element={<AuthGuard/>}>
    <Route element={<RoleGuard roles={['customer']}/> }>
      <Route path="customer" element={<CustomerLayout/>}>
        <Route index element={<CustomerDashboard/>}/><Route path="profile" element={<AccountProfile/>}/><Route path="addresses" element={<Addresses/>}/><Route path="cart" element={<Cart/>}/><Route path="checkout" element={<Checkout/>}/><Route path="orders" element={<Orders/>}/><Route path="orders/:id" element={<OrderDetails/>}/><Route path="orders/:id/track" element={<TrackOrder/>}/><Route path="payments" element={<Payments/>}/><Route path="wishlist" element={<Wishlist/>}/><Route path="reviews" element={<Reviews/>}/><Route path="receipts" element={<Receipts/>}/><Route path="support" element={<Support/>}/><Route path="settings" element={<Settings/>}/>
      </Route>
    </Route>
    <Route element={<RoleGuard roles={WORKER_ROLES}/> }>
      <Route path="worker" element={<WorkerLayout/>}><Route index element={<WorkerDashboard/>}/><Route path="tasks" element={<WorkerTasks/>}/><Route path="tasks/:id" element={<TaskDetails/>}/><Route path="attendance" element={<Attendance/>}/><Route path="gps-check-in" element={<GPSCheckIn/>}/><Route path="shifts" element={<Shifts/>}/><Route path="leave" element={<LeaveRequests/>}/><Route path="performance" element={<Performance/>}/></Route>
    </Route>
    <Route element={<RoleGuard roles={['rider']}/> }>
      <Route path="rider" element={<RiderLayout/>}><Route index element={<RiderDashboard/>}/><Route path="assignments" element={<Assignments/>}/><Route path="deliveries/:id" element={<DeliveryDetails/>}/><Route path="deliveries/:id/navigation" element={<NavigationPage/>}/><Route path="deliveries/:id/location" element={<LiveLocation/>}/><Route path="deliveries/:id/proof" element={<ProofOfDelivery/>}/><Route path="deliveries/:id/failed" element={<FailedDelivery/>}/><Route path="history" element={<History/>}/><Route path="profile" element={<RiderProfile/>}/></Route>
    </Route>
    <Route element={<RoleGuard roles={ADMIN_ROLES}/> }>
      <Route path="admin" element={<AdminLayout/>}><Route index element={<AdminDashboard/>}/><Route path="products" element={<AdminProducts/>}/><Route path="categories" element={<AdminCategories/>}/><Route path="orders" element={<AdminOrders/>}/><Route path="customers" element={<AdminCustomers/>}/><Route path="inventory" element={<AdminInventory/>}/><Route path="warehouses" element={<AdminUnavailable title="Warehouses"/>}/><Route path="suppliers" element={<AdminUnavailable title="Suppliers"/>}/><Route path="deliveries" element={<AdminDeliveries/>}/><Route path="riders" element={<AdminRiders/>}/><Route path="workforce" element={<AdminUnavailable title="Workforce management"/>}/><Route path="finance" element={<AdminPayments/>}/><Route path="marketing" element={<AdminUnavailable title="Marketing and promotions"/>}/><Route path="support" element={<AdminSupport/>}/><Route path="analytics" element={<AdminReports/>}/><Route path="settings" element={<AdminSettings/>}/></Route>
    </Route>
    <Route element={<RoleGuard roles={['owner']}/> }>
      <Route path="owner" element={<OwnerLayout/>}><Route index element={<OwnerDashboard/>}/><Route path="administrators" element={<Administrators/>}/><Route path="permissions" element={<Permissions/>}/><Route path="financial" element={<FinancialOverview/>}/><Route path="system-health" element={<SystemHealth/>}/><Route path="audit-logs" element={<AuditLogs/>}/><Route path="security-events" element={<SecurityEvents/>}/><Route path="integrations" element={<Integrations/>}/><Route path="settings" element={<SystemSettings/>}/></Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route>
</Routes>}