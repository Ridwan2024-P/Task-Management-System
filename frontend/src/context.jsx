import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from './api';
const AuthCtx = createContext(), ToastCtx = createContext();
export const useAuth = () => useContext(AuthCtx);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((type, text) => {
    const id = Math.random();
    setItems((i) => [...i, { id, type, text }]);
    setTimeout(() => setItems((i) => i.filter((x) => x.id !== id)), 3800);
  }, []);
  const toast = { success: (t) => push('success', t), error: (t) => push('error', t) };
  return (
    <ToastCtx.Provider value={toast}>{children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.text}</div>)}
      </div></ToastCtx.Provider>);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);
  const authenticate = (data) => { localStorage.setItem('token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const updateUser = (u) => setUser(u);
  return <AuthCtx.Provider value={{ user, loading, authenticate, logout, updateUser }}>{children}</AuthCtx.Provider>;
}