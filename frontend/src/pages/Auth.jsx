import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { PasswordInput } from '../components.jsx';

function Field({ label, error, children }) {
  return <label className="field"><span>{label}</span>{children}{error && <em className="err">{error}</em>}</label>;
}

export default function Auth() {
  const [reg, setReg] = useState(false);
  const [f, setF] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
  e.preventDefault();
  const v = {};
  if (reg && !f.fullName.trim()) v.fullName = 'Full name is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) v.email = 'Enter a valid email address';
  if (!f.password) v.password = 'Password is required';
  else if (reg && f.password.length < 8) v.password = 'Use at least 8 characters';
  if (reg && f.password !== f.confirmPassword) v.confirmPassword = 'Passwords do not match';
  setErrors(v);
  if (Object.keys(v).length) return;
  try {
    const { data } = await api.post(reg ? '/auth/register' : '/auth/login', f);
    localStorage.setItem('token', data.token);
    window.location.href = '/dashboard';
  } catch (err) {
    setErrors(err.response?.data?.errors || { password: errMsg(err) });
  }
};


  const toggle = (e) => { e.preventDefault(); setReg(!reg); setErrors({}); };
  return (
    <div className="auth">
      <section className="auth-art">
        <div className="brand"><span className="mark" />Task Management System</div>
        <h1>Plan the day.<br />Finish the day.</h1>
        <p>One calm place for every task, deadline and priority.</p>
        <div className="sheet" aria-hidden="true">
          <div><i className="dot done" /><b>Send project brief</b><span>Done</span></div>
          <div><i className="dot prog" /><b>Review pull requests</b><span>In progress</span></div>
          <div><i className="dot" /><b>Plan next sprint</b><span>Pending</span></div>
        </div>
      </section>
      <section className="auth-form">
        <form onSubmit={submit} noValidate>
          <h2>{reg ? 'Create your account' : 'Log in'}</h2>
          {reg && <Field label="Full name" error={errors.fullName}><input value={f.fullName} onChange={set('fullName')} autoComplete="name" /></Field>}
          <Field label="Email address" error={errors.email}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          <Field label="Password" error={errors.password}><PasswordInput value={f.password} onChange={set('password')} autoComplete={reg ? 'new-password' : 'current-password'} /></Field>
          {reg && <Field label="Confirm password" error={errors.confirmPassword}><PasswordInput value={f.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" /></Field>}
          {!reg && <p className="alt" style={{ textAlign: 'right', margin: '-4px 0 8px' }}><Link to="/forgot-password">Forgot password?</Link></p>}
          <button className="btn wide">{reg ? 'Create account' : 'Log in'}</button>
          <p className="alt">{reg ? 'Already have an account?' : 'New to Taskflow?'} <a href="#" onClick={toggle}>{reg ? 'Log in' : 'Create an account'}</a></p>
        </form>
      </section>
    </div>);
}