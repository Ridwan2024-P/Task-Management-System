import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from './api';
import { useAuth, useToast } from './context.jsx';
import { Field, Modal } from './components.jsx';

const TABS = [['profile', 'Profile'], ['password', 'Password'], ['account', 'Account']];

export default function ProfileModal({ onClose }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('profile');
  const initials = user.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <Modal title="Account settings" onClose={onClose}>
               <div className="profile-head">
        <span className="avatar">{initials}</span>
        <div><strong>{user.fullName}</strong>
          <small className="muted">{user.email}</small>
          <small className="muted">Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</small></div>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([k, v]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{v}</button>)}
      </div>
      {tab === 'profile' && <ProfileTab onClose={onClose} />}
      {tab === 'password' && <PasswordTab onClose={onClose} />}
      {tab === 'account' && <AccountTab />}
    </Modal>);
}

function ProfileTab({ onClose }) {
  const { user, updateUser } = useAuth(), toast = useToast();
  const [p, setP] = useState({ fullName: user.fullName, email: user.email });
  const [errors, setErrors] = useState({}), [busy, setBusy] = useState(false);
  const changed = p.fullName.trim() !== user.fullName || p.email.trim().toLowerCase() !== user.email;
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!p.fullName.trim()) v.fullName = 'Full name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) v.email = 'Enter a valid email address';
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const { data } = await api.put('/auth/me', p);
      updateUser(data.user); setP({ fullName: data.user.fullName, email: data.user.email });
      toast.success('Profile updated'); onClose();
    } catch (err) { setErrors(err.response?.data?.errors || {}); toast.error(errMsg(err)); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Full name" error={errors.fullName}><input value={p.fullName} onChange={set('fullName')} maxLength={100} autoComplete="name" /></Field>
      <Field label="Email address" error={errors.email}><input type="email" value={p.email} onChange={set('email')} autoComplete="email" /></Field>
      <div className="actions"><button type="button" className="btn ghost" onClick={onClose}>Close</button>
        <button className="btn" disabled={busy || !changed}>{busy ? 'Saving…' : 'Save changes'}</button></div>
    </form>);
}

function PasswordTab({ onClose }) {
  const toast = useToast();
  const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };
  const [pw, setPw] = useState(empty);
  const [errors, setErrors] = useState({}), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setPw({ ...pw, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!pw.currentPassword) v.currentPassword = 'Enter your current password';
    if (pw.newPassword.length < 8) v.newPassword = 'Use at least 8 characters';
    if (pw.newPassword !== pw.confirmPassword) v.confirmPassword = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await api.put('/auth/me/password', pw);
      setPw(empty); toast.success('Password updated'); onClose();
    } catch (err) { setErrors(err.response?.data?.errors || {}); toast.error(errMsg(err)); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Current password" error={errors.currentPassword}><input type="password" value={pw.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" /></Field>
      <Field label="New password" error={errors.newPassword}><input type="password" value={pw.newPassword} onChange={set('newPassword')} autoComplete="new-password" /></Field>
      <Field label="Confirm new password" error={errors.confirmPassword}><input type="password" value={pw.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" /></Field>
      <div className="actions"><button type="button" className="btn ghost" onClick={onClose}>Close</button>
        <button className="btn" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></div>
    </form>);
}

function AccountTab() {
  const { logout } = useAuth(), toast = useToast(), nav = useNavigate();
  const [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!password) return setError('Enter your password to confirm');
    setBusy(true);
    try {
      await api.delete('/auth/me', { data: { password } });
      logout(); nav('/login'); toast.success('Your account has been deleted');
    } catch (err) { setError(err.response?.data?.errors?.password || errMsg(err)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate>
      <p className="muted danger-note">Deleting your account permanently removes it along with all of your tasks. This cannot be undone.</p>
      <Field label="Confirm with your password" error={error}><input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} autoComplete="current-password" /></Field>
      <div className="actions"><button className="btn danger" disabled={busy}>{busy ? 'Deleting…' : 'Delete my account'}</button></div>
    </form>);
}