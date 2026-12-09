import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useToast } from '../context.jsx';
import { Modal, TaskForm,Pagination, PRIORITIES, STATUSES, fmtDate, isOverdue } from '../components.jsx';

// skeleton
const TaskSkeleton = () => (
  <li className="task" aria-hidden="true">
    <span className="sk sk-circle" />
    <div><div className="sk sk-line w70" /><div className="sk sk-line w40" /></div>
    <span className="sk sk-chip" />
    <span className="sk sk-box" />
    <span className="sk sk-sm" />
    <span className="sk sk-sm" />
  </li>
);

export default function Tasks() {
 const toast = useToast(), [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({ q: '', status: '', priority: '', due: '', sort: 'newest', page: 1 });
  const [q, setQ] = useState(''), [tasks, setTasks] = useState([]), [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, pages: 1, limit: 10 });
  const [modal, setModal] = useState(params.get('new') ? { type: 'form' } : null);

  useEffect(() => { const t = setTimeout(() => setFilters((f) => (f.q === q ? f : { ...f, q, page: 1 })), 300); return () => clearTimeout(t); }, [q]);

  const lastKey = useRef('');
  const load = useCallback(async () => {
    const key = JSON.stringify(filters);
    if (lastKey.current !== key) { lastKey.current = key; setLoading(true); }
    try {
      const { data } = await api.get('/tasks', { params: { ...filters, limit: 10 } });
      setTasks(data.tasks); setMeta({ total: data.total, pages: data.pages, limit: data.limit });
     
      if (data.page !== filters.page) setFilters((f) => ({ ...f, page: data.page }));
    }
    catch (e) { toast.error(errMsg(e)); }
    setLoading(false);
  }, [filters]);
  useEffect(() => { load(); }, [load]);
  const close = () => { setModal(null); if (params.get('new')) setParams({}); };
  const setF = (k) => (e) =>
  setFilters((f) => ({
    ...f,
    [k]: e.target.value,
    page: 1
  }));
  const goTo = (page) => { setFilters((f) => ({ ...f, page })); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const save = async (form) => {
    try {
      if (form.id) await api.put(`/tasks/${form.id}`, form); else await api.post('/tasks', form);
      toast.success(form.id ? 'Task updated' : 'Task created'); close(); load();
    } catch (e) { toast.error(errMsg(e)); return e.response?.data?.errors || {}; }
  };
  const changeStatus = async (t, status) => {
    try { await api.put(`/tasks/${t.id}`, { ...t, status }); toast.success('Status updated'); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async (t) => {
    try { await api.delete(`/tasks/${t.id}`); toast.success('Task deleted'); close(); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const filtered = filters.status || filters.priority || filters.due || filters.q;

  return (
    <>
      <header className="page-head">
  <div>
    <h1>My tasks</h1>
    <p className="muted">
      {meta.total} task{meta.total !== 1 && 's'}
    </p>
  </div>
  <button className="btn" onClick={() => setModal({ type: 'form' })}>
    New task
  </button>
</header>

<div className="toolbar">
  <input
    className="search"
    type="search"
    placeholder="Search by title"
    value={q}
    onChange={(e) => setQ(e.target.value)}
    aria-label="Search tasks"
  />

  <select
    value={filters.status}
    onChange={setF('status')}
    aria-label="Filter by status"
  >
    <option value="">All statuses</option>
    {Object.entries(STATUSES).map(([k, v]) => (
      <option key={k} value={k}>{v}</option>
    ))}
  </select>

  <select
    value={filters.priority}
    onChange={setF('priority')}
    aria-label="Filter by priority"
  >
    <option value="">All priorities</option>
    {Object.entries(PRIORITIES).map(([k, v]) => (
      <option key={k} value={k}>{v}</option>
    ))}
  </select>

  <select
    value={filters.due}
    onChange={setF('due')}
    aria-label="Filter by due date"
  >
    <option value="">Any due date</option>
    <option value="overdue">Overdue</option>
    <option value="today">Due today</option>
    <option value="week">Next 7 days</option>
  </select>

  <select
    value={filters.sort}
    onChange={setF('sort')}
    aria-label="Sort tasks"
  >
    <option value="newest">Newest first</option>
    <option value="oldest">Oldest first</option>
    <option value="due">Due date</option>
    <option value="priority">Priority</option>
  </select>
</div>

{loading ? (
  <ul className="list">
    {Array.from({ length: 10 }, (_, i) => (
      <TaskSkeleton key={i} />
    ))}
  </ul>
) : tasks.length === 0 ? (
  <div className="empty">
    <div className="empty-art" />
    <h3>
      {filtered
        ? 'No tasks match these filters'
        : 'Your task list is empty'}
    </h3>

    <p className="muted">
      {filtered
        ? 'Try a different search or clear a filter.'
        : 'Create your first task to start tracking your work.'}
    </p>

    {!filtered && (
      <button
        className="btn"
        onClick={() => setModal({ type: 'form' })}
      >
        Create a task
      </button>
    )}
  </div>
) : (
  <ul className="list">
    {tasks.map((t) => (
      <li key={t.id} className={`task ${t.status}`}>
        <button
          className="check"
          aria-label={
            t.status === 'completed'
              ? 'Mark as pending'
              : 'Mark as completed'
          }
          onClick={() =>
            changeStatus(
              t,
              t.status === 'completed' ? 'pending' : 'completed'
            )
          }
        />

        <div
          className="t-main"
          onClick={() => setModal({ type: 'view', task: t })}
        >
          <b>{t.title}</b>
          {t.description && <small>{t.description}</small>}
        </div>

        <span className={`chip ${t.priority}`}>
          {PRIORITIES[t.priority]}
        </span>

        <select
          className="inline"
          value={t.status}
          onChange={(e) => changeStatus(t, e.target.value)}
          aria-label="Change status"
        >
          {Object.entries(STATUSES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>

        <span className={`due ${isOverdue(t) ? 'late' : ''}`}>
          {fmtDate(t.dueDate)}
        </span>

        <div className="row-actions">
          <button
            className="link"
            onClick={() => setModal({ type: 'form', task: t })}
          >
            Edit
          </button>

          <button
            className="link danger"
            onClick={() => setModal({ type: 'delete', task: t })}
          >
            Delete
          </button>
        </div>
      </li>
    ))}
  </ul>
  
)}
{!loading && (
  <Pagination
    page={filters.page}
    pages={meta.pages}
    total={meta.total}
    limit={meta.limit}
    onChange={goTo}
  />
)}

{modal?.type === 'form' && (
  <Modal
    title={modal.task ? 'Edit task' : 'New task'}
    onClose={close}
  >
    <TaskForm
      task={modal.task}
      onSubmit={save}
      onCancel={close}
    />
  </Modal>
)}

{modal?.type === 'view' && (
  <Modal title="Task details" onClose={close}>
    <h3 className="detail-title">{modal.task.title}</h3>

    <p className="detail-desc">
      {modal.task.description || 'No description added.'}
    </p>

    <dl className="detail">
      <div>
        <dt>Priority</dt>
        <dd>
          <span className={`chip ${modal.task.priority}`}>
            {PRIORITIES[modal.task.priority]}
          </span>
        </dd>
      </div>

      <div>
        <dt>Status</dt>
        <dd>{STATUSES[modal.task.status]}</dd>
      </div>

      <div>
        <dt>Due date</dt>
        <dd>{fmtDate(modal.task.dueDate)}</dd>
      </div>

      <div>
        <dt>Created</dt>
        <dd>
          {new Date(modal.task.createdAt).toLocaleDateString()}
        </dd>
      </div>
    </dl>

    <div className="actions">
      <button
        className="btn ghost"
        onClick={() =>
          setModal({ type: 'delete', task: modal.task })
        }
      >
        Delete
      </button>

      <button
        className="btn"
        onClick={() =>
          setModal({ type: 'form', task: modal.task })
        }
      >
        Edit task
      </button>
    </div>
  </Modal>
)}

{modal?.type === 'delete' && (
  <Modal
    title="Delete this task?"
    narrow
    onClose={close}
  >
    <p>
      “{modal.task.title}” will be permanently removed.
      This cannot be undone.
    </p>

    <div className="actions">
      <button className="btn ghost" onClick={close}>
        Keep task
      </button>

      <button
        className="btn danger"
        onClick={() => remove(modal.task)}
      >
        Delete task
      </button>
    </div>
  </Modal>
)}
    </>);
}