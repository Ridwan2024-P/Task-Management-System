export function Field({ label, error, children }) {
  return <label className="field"><span>{label}</span>{children}{error && <em className="err">{error}</em>}</label>;
}

export default function AuthLayout({ children }) {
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
      <section className="auth-form">{children}</section>
    </div>
  );
}