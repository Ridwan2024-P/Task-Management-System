import { useEffect, useState } from 'react';

export const PRIORITIES = {
  low: 'Low',
  medium: 'Medium',
  high: 'High'
};

export const STATUSES = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed'
};

export const fmtDate = (d) =>
  d
    ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'No due date';

export const isOverdue = (t) =>
  t.dueDate &&
  t.status !== 'completed' &&
  t.dueDate < new Date().toLocaleDateString('en-CA');

export function Modal({ title, onClose, children, narrow }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();

    window.addEventListener('keydown', k);

    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={onClose}>
      <div
        className={`modal ${narrow ? 'narrow' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

const EyeIcon = ({ off }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />

    {off && <line x1="3" y1="3" x2="21" y2="21" />}
  </svg>
);

export function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw-wrap">
      <input {...props} type={show ? 'text' : 'password'} />

      <button
        type="button"
        className="pw-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        title={show ? 'Hide password' : 'Show password'}
      >
        <EyeIcon off={show} />
      </button>
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <em className="err">{error}</em>}
    </label>
  );
}

export function TaskForm({ task, onSubmit, onCancel }) {
  const [f, setF] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: '',
    ...task
  });

  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    const v = {};

    if (!f.title.trim()) {
      v.title = 'Give your task a title';
    }

    if (Object.keys(v).length) {
      return setErrors(v);
    }

    setBusy(true);

    const serverErrors = await onSubmit(f);

    if (serverErrors) {
      setErrors(serverErrors);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <Field label="Title" error={errors.title}>
        <input
          value={f.title}
          onChange={set('title')}
          maxLength={150}
          autoFocus
          placeholder="What needs doing?"
        />
      </Field>

      <Field label="Description">
        <textarea
          rows={3}
          value={f.description}
          onChange={set('description')}
          placeholder="Add details, links, or notes"
        />
      </Field>

      <div className="row3">
        <Field label="Priority" error={errors.priority}>
          <select value={f.priority} onChange={set('priority')}>
            {Object.entries(PRIORITIES).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>

        <Field label="Status" error={errors.status}>
          <select value={f.status} onChange={set('status')}>
            {Object.entries(STATUSES).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>

        <Field label="Due date" error={errors.dueDate}>
          <input
            type="date"
            value={f.dueDate || ''}
            onChange={set('dueDate')}
          />
        </Field>
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn ghost"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button className="btn" disabled={busy}>
          {busy
            ? 'Saving…'
            : task?.id
              ? 'Save changes'
              : 'Create task'}
        </button>
      </div>
    </form>
  );
}


const pageList = (page, pages) => {
  const set = new Set([1, pages, page - 1, page, page + 1]);

  const nums = [...set]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);

  return nums.flatMap((n, i) =>
    i && n - nums[i - 1] > 1
      ? ['gap' + n, n]
      : [n]
  );
};

export function Pagination({ page, pages, total, limit, onChange }) {
  if (pages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav className="pager" aria-label="Pagination">
      <span className="muted pager-info">
        {from}–{to} of {total}
      </span>

      <div className="pager-btns">
        <button
          className="btn ghost"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>

        {pageList(page, pages).map((n) =>
          typeof n === 'string' ? (
            <span key={n} className="pager-gap">…</span>
          ) : (
            <button
              key={n}
              className={`btn ghost pager-num ${n === page ? 'on' : ''}`}
              aria-current={n === page ? 'page' : undefined}
              onClick={() => onChange(n)}
            >
              {n}
            </button>
          )
        )}

        <button
          className="btn ghost"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}