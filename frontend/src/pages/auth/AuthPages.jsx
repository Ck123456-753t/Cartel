import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { Button } from '../../components/common/Button.jsx';
import { PageHeading, Notice, ComingSoon } from '../../components/common/PageState.jsx';
import { ADMIN_ROLES, portalForRole, ROLE_PORTALS, WORKER_ROLES } from '../../constants/roles.js';
import './admin-auth.css';

function homeForRole(role) {
  if (role === 'owner') return '/owner';
  if (ADMIN_ROLES.includes(role)) return '/admin';
  if (role === 'rider') return '/rider';
  if (WORKER_ROLES.includes(role)) return '/worker';
  return '/customer';
}

function AuthForm({ mode, portal = 'standard', rolePortal }) {
  const register = mode === 'register';
  const administrator = portal === 'admin' || ['manager', 'admin', 'owner'].includes(rolePortal?.role);
  const expectedRole = rolePortal?.role;
  const { user, login, adminLogin, register: createAccount, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installMessage, setInstallMessage] = useState('');
  const authPageClass = `auth-page${administrator ? ' admin-auth-page' : ''}${rolePortal ? ` role-auth-page role-${rolePortal.slug}` : ''}`;

  useEffect(() => {
    if (!rolePortal) return undefined;
    function captureInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }
    function clearInstallPrompt() {
      setInstallPrompt(null);
      setInstallMessage('App installed successfully.');
    }
    window.addEventListener('beforeinstallprompt', captureInstallPrompt);
    window.addEventListener('appinstalled', clearInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt);
      window.removeEventListener('appinstalled', clearInstallPrompt);
    };
  }, [rolePortal]);

  async function installPortal() {
    if (!installPrompt) {
      setInstallMessage('To install, open your browser menu and choose “Install app” or “Add to Home Screen.”');
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    setInstallMessage(choice.outcome === 'accepted' ? 'App installed successfully.' : 'Installation cancelled. You can install it later from your browser menu.');
  }

  if (user) {
    const administratorRole = ADMIN_ROLES.includes(user.role) || user.role === 'owner';
    const alreadyInPortal = expectedRole ? user.role === expectedRole : administrator ? administratorRole : !administratorRole;
    if (alreadyInPortal) return <Navigate to={homeForRole(user.role)} replace/>;
    return <section className={authPageClass} style={{ '--portal-accent': rolePortal?.accent || '#506454' }}><div className="auth-card">
      <p className="eyebrow">ACCOUNT PORTAL</p><h1>Switch accounts</h1>
      <p className="muted">You’re currently signed in as {user.name} in a different portal. Sign out before switching accounts.</p>
      <Button onClick={logout}>Sign out and continue</Button>
      <p className="muted auth-portal-link"><Link to={homeForRole(user.role)}>Return to your current workspace</Link></p>
    </div></section>;
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      let signedInUser;
      if (register) {
        signedInUser = await createAccount({ name: form.get('name'), email: form.get('email'), password: form.get('password'), phone: form.get('phone') });
      } else {
        const credentials = { email: form.get('email'), password: form.get('password') };
        signedInUser = administrator ? await adminLogin(credentials) : await login(credentials);
      }
      if (expectedRole && signedInUser.role !== expectedRole) {
        logout();
        throw new Error(`This sign-in is for ${rolePortal.label} accounts. Your account role is ${signedInUser.role}.`);
      }
      const requestedPath = location.state?.from;
      const isAdminPath = requestedPath?.startsWith('/admin') || requestedPath?.startsWith('/owner');
      const canOpenRequestedPath = expectedRole
        ? signedInUser.role === expectedRole
        : administrator
        ? requestedPath?.startsWith('/owner') ? signedInUser.role === 'owner' : ADMIN_ROLES.includes(signedInUser.role)
        : !isAdminPath;
      const destination = requestedPath && canOpenRequestedPath
        ? requestedPath
        : homeForRole(signedInUser.role);
      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className={authPageClass} style={{ '--portal-accent': rolePortal?.accent || '#506454' }}>
    <div className="auth-card">
      <Link className="brand auth-brand" to="/"><span className="brand-mark">S</span><span>SHALLOM<small>SHOPS</small></span></Link>
      <p className="eyebrow">{rolePortal ? `${rolePortal.label.toUpperCase()} PORTAL` : administrator ? 'SECURE STAFF PORTAL' : 'YOUR LITTLE CORNER'}</p>
      <h1>{register ? 'A lovely place to begin' : rolePortal ? `${rolePortal.label} sign in` : administrator ? 'Administrator sign in' : 'Welcome back'}</h1>
      <p className="muted">{register ? 'Create an account to save your bag and orders.' : rolePortal ? `Sign in with your assigned ${rolePortal.label.toLowerCase()} account.` : administrator ? 'Sign in with your manager, administrator, or owner account.' : 'Sign in to see your orders and saved details.'}</p>
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="form-stack">
        {register && <label>Your name<input name="name" minLength="2" required autoComplete="name"/></label>}
        <label>Email address<input name="email" type="email" required autoComplete="username"/></label>
        {register && <label>Phone (optional)<input name="phone" autoComplete="tel"/></label>}
        <label>Password<div className="password-input-wrap"><input name="password" type={showPassword ? 'text' : 'password'} required minLength="10" autoComplete={register ? 'new-password' : 'current-password'}/><button className="password-visibility-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(visible => !visible)}>{showPassword ? 'Hide' : 'Show'}</button></div><small>At least 10 characters.</small></label>
        <Button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create my account ↗' : administrator ? 'Sign in to administration ↗' : 'Sign in ↗'}</Button>
      </form>
      {rolePortal && <div className="portal-install"><button type="button" className="button secondary" onClick={installPortal}>Install {rolePortal.label} app</button>{installMessage && <p className="muted" role="status">{installMessage}</p>}</div>}
      {rolePortal
        ? <div className="role-portal-links"><Link className="muted auth-portal-link" to="/">← Return to the shop</Link><details><summary>Other sign-in portals</summary><div>{ROLE_PORTALS.filter(item => item.role !== rolePortal.role).map(item => <Link key={item.role} to={item.loginPath}>{item.label}</Link>)}</div></details></div>
        : administrator
          ? <p className="muted auth-portal-link"><Link to="/">← Return to the shop</Link></p>
        : <><p className="muted">{register ? 'Already have an account?' : 'New to Shallom Shops?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>{!register && <><Link className="muted" to="/forgot-password">Forgot password?</Link><p className="muted auth-portal-link">Shop administrator? <Link to="/admin/login">Administrator sign in</Link></p></>}</>}
    </div>
  </section>;
}

export function Login(){return <AuthForm mode="login"/>}
export function RoleLogin({ role }) { const rolePortal = portalForRole(role); return rolePortal ? <AuthForm mode="login" rolePortal={rolePortal} /> : <Login/>; }
export function AdminLogin(){return <RoleLogin role="admin"/>}
export function Register(){return <AuthForm mode="register"/>}
export function ForgotPassword(){return <ComingSoon title="Password recovery" backend="Account recovery email delivery is not configured. Contact the shop owner to regain access."/>}
export function ResetPassword(){return <ComingSoon title="Reset password" backend="Secure reset-token generation and email delivery are not implemented yet."/>}
export function VerifyAccount(){return <ComingSoon title="Account verification" backend="Email and phone verification providers are not connected."/>}
export function LegalPage({kind}){const content={privacy:['Privacy policy','We collect account, order, address, and operational information required to provide shop services. This build does not yet include a self-service data export or deletion workflow. Contact the business owner for privacy requests.'],terms:['Terms and conditions','Orders are subject to product availability and final confirmation. Payment providers are not enabled in this release. Do not submit payment details through this site.'],delivery:['Delivery and returns','Delivery timing, service areas, fees, and returns are not yet configured in the system. Please contact the shop before placing an order.']}[kind];return <section className="section prose"><p className="eyebrow">SHALLOM SHOPS</p><h1>{content[0]}</h1><p>{content[1]}</p><p>Have questions? <Link to="/contact">Contact the shop.</Link></p></section>}