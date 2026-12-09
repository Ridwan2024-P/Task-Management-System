import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import AuthLayout, { Field } from '../AuthLayout.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email address');
    setError('');
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.errors?.email || errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      {sent ? (
        <form onSubmit={(e) => e.preventDefault()}>
          <h2>Check your email</h2>
          <p className="alt">If an account exists for <strong>{email}</strong>, we have sent a link to reset your password. It expires in 30 minutes.</p>
          <p className="alt">Nothing arrived? Check your spam folder, or <a href="#" onClick={(e) => { e.preventDefault(); setSent(false); }}>try again</a>.</p>
          <p className="alt"><Link to="/login">Back to log in</Link></p>
        </form>
      ) : (
        <form onSubmit={submit} noValidate>
          <h2>Forgot your password?</h2>
          <p className="alt">Enter your account email and we will send you a link to choose a new password.</p>
          <Field label="Email address" error={error}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus />
          </Field>
          <button className="btn wide" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          <p className="alt"><Link to="/login">Back to log in</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}