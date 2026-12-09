import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import AuthLayout, { Field } from '../AuthLayout.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [f, setF] = useState({ newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (f.newPassword.length < 8) v.newPassword = 'Use at least 8 characters';
    if (f.newPassword !== f.confirmPassword) v.confirmPassword = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, ...f });
      setDone(true);
    } catch (err) {
      setErrors(err.response?.data?.errors || { form: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  if (!token)
    return (
      <AuthLayout>
        <form onSubmit={(e) => e.preventDefault()}>
          <h2>Invalid reset link</h2>
          <p className="alt">This link is missing its token. Request a new one.</p>
          <p className="alt"><Link to="/forgot-password">Send a new reset link</Link></p>
        </form>
      </AuthLayout>
    );

  if (done)
    return (
      <AuthLayout>
        <form onSubmit={(e) => e.preventDefault()}>
          <h2>Password updated</h2>
          <p className="alt">Your password has been changed. You can now log in with the new one.</p>
          <Link to="/login" className="btn wide" style={{ textAlign: 'center', textDecoration: 'none' }}>Go to log in</Link>
        </form>
      </AuthLayout>
    );

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate>
        <h2>Choose a new password</h2>
        <Field label="New password" error={errors.newPassword}>
          <input type="password" value={f.newPassword} onChange={set('newPassword')} autoComplete="new-password" autoFocus />
        </Field>
        <Field label="Confirm new password" error={errors.confirmPassword}>
          <input type="password" value={f.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
        </Field>
        {errors.form && <em className="err">{errors.form} <Link to="/forgot-password">Request a new link</Link></em>}
        <button className="btn wide" disabled={busy}>{busy ? 'Saving…' : 'Reset password'}</button>
        <p className="alt"><Link to="/login">Back to log in</Link></p>
      </form>
    </AuthLayout>
  );
}