import { useState } from 'react';

function Field({ label, error, children }) {
  return <label className="field"><span>{label}</span>{children}{error && <em className="err">{error}</em>}</label>;
}

export default function Auth() {
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const v = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) v.email = 'Enter a valid email address';
    if (!f.password) v.password = 'Password is required';
    setErrors(v);
  };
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
          <h2>Log in</h2>
          <Field label="Email address" error={errors.email}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          <Field label="Password" error={errors.password}><input type="password" value={f.password} onChange={set('password')} autoComplete="current-password" /></Field>
          <button className="btn wide">Log in</button>
        </form>
      </section>
    </div>);
}
