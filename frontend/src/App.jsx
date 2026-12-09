import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tasks from './pages/Tasks.jsx';
import ForgotPassword from './pages/ForgetPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import ProfileModal from './ProfileModal.jsx';
import { useEffect, useState } from 'react';

function Protected() {
  const { user, loading } = useAuth();
if (loading) return null;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}
function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate(), { pathname } = useLocation();
  const [open, setOpen] = useState(false), [profileOpen, setProfileOpen] = useState(false);
  const initials = user.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const signOut = () => { logout(); nav('/login'); };
  const openProfile = () => { setOpen(false); setProfileOpen(true); };
  
  const isOn = (p) => pathname === p || pathname.startsWith(p + '/') || (p === '/dashboard' && pathname === '/');
  const item = (to, label) => <Link to={to} className={isOn(to) ? 'on' : ''}>{label}</Link>;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  return (
    <div className="shell">
     
      <aside className="side">
        <div className="brand"><span className="mark" />Taskflow</div>
        <nav>
          {item('/dashboard', 'Dashboard')}
          {item('/tasks', 'My tasks')}
        </nav>
        <div className="me">
          <button className="me-btn" onClick={openProfile} aria-label="Account settings">
            <span className="avatar">{initials}</span>
            <div><strong>{user.fullName}</strong><small>{user.email}</small></div>
          </button>
          <button className="link" onClick={signOut}>Log out</button>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <div className="topbar-in">
            <button className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <span /><span /><span />
            </button>
            <div className="brand"><span className="mark" />Taskflow</div>
            <span className="avatar" title={user.fullName}>{initials}</span>
          </div>
        </header>

        {open && <div className="scrim" onClick={() => setOpen(false)} />}
        <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
          <div className="drawer-head">
            <div className="brand"><span className="mark" />Taskflow</div>
            <button className="x" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
          </div>
          <nav className="drawer-links">
             {item('/dashboard', 'Dashboard')}
              {item('/tasks', 'My tasks')}
          </nav>
          <div className="drawer-user">
            <button className="me-btn" onClick={openProfile} aria-label="Account settings">
              <span className="avatar">{initials}</span>
              <div><strong>{user.fullName}</strong><small>{user.email}</small></div>
            </button>
            <button className="link" onClick={signOut}>Log out</button>
          </div>
        </aside>

        <main className="main"><Outlet /></main>
      </div>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
function Guest({ mode }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : <Auth mode={mode} />;
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Guest mode="login" />} />
      <Route path="/register" element={<Guest mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>);
}