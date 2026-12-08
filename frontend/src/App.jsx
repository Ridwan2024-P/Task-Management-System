import { NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './context.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tasks from './pages/Tasks.jsx';

function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center"><div className="spinner" /></div>;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}
function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const initials = user.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="mark" />Taskflow</div>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/tasks">My tasks</NavLink>
        </nav>
        <div className="me">
          <span className="avatar">{initials}</span>
          <div><strong>{user.fullName}</strong><small>{user.email}</small></div>
          <button className="link" onClick={() => { logout(); nav('/login'); }}>Log out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>);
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
      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>);
}
