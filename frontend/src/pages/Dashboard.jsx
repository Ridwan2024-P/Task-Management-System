import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth, useToast } from '../context.jsx';
import { fmtDate, Pagination } from '../components.jsx';

export default function Dashboard() {
  const { user } = useAuth(), toast = useToast();
  const [stats, setStats] = useState(null), [soon, setSoon] = useState([]);
  const [page, setPage] = useState(1), [meta, setMeta] = useState({ total: 0, pages: 1, limit: 10 });
  useEffect(() => {
    Promise.all([api.get('/tasks/stats'), api.get('/tasks', { params: { sort: 'due', open: 1, hasDue: 1, page, limit: 10 } })])
      .then(([s, t]) => {
        setStats(s.data); setSoon(t.data.tasks);
        setMeta({ total: t.data.total, pages: t.data.pages, limit: t.data.limit });
        if (t.data.page !== page) setPage(t.data.page);
      })
      .catch((e) => toast.error(errMsg(e)));
  }, [page]);


  if (!stats) return (
    <div aria-hidden="true">
      <header className="page-head">
        <div><div className="sk" style={{ width: 260, height: 30 }} /><div className="sk" style={{ width: 200, height: 14, marginTop: 10 }} /></div>
        <div className="sk" style={{ width: 100, height: 40 }} />
      </header>
      <section className="hero">
        <div className="sk" style={{ width: 150, height: 150, borderRadius: '50%' }} />
        <div className="stats">{[0, 1, 2, 3].map((i) => <div key={i}><div className="sk" style={{ width: 80, height: 14 }} /><div className="sk" style={{ width: 50, height: 40, marginTop: 10 }} /></div>)}</div>
      </section>
      <section className="panel">
        <div className="panel-head"><div className="sk" style={{ width: 120, height: 22 }} /></div>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="mini"><div className="sk" style={{ flex: 1, height: 16 }} /><div className="sk sk-chip" /><div className="sk sk-sm" /></div>)}
      </section>
    </div>
  );
  const pct = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const R = 52, C = 2 * Math.PI * R;
  const hour = new Date().getHours();
  const items = [['Total tasks', stats.total, ''], ['Pending', stats.pending, 'pending'], ['In progress', stats.inProgress, 'prog'], ['Completed', stats.completed, 'done']];



  return (
    <>



      <header className="page-head">
        <div><h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}, {user.fullName.split(' ')[0]}</h1>
          <p className="muted">{stats.overdue ? `${stats.overdue} overdue task${stats.overdue > 1 ? 's' : ''} need attention.` : 'Nothing is overdue. Nice work.'}</p></div>
        <Link className="btn" to="/tasks?new=1">New task</Link>
      </header>




      <section className="hero">
        <div className="ring">
          <svg viewBox="0 0 120 120" aria-label={`${pct}% complete`}>
            <circle cx="60" cy="60" r={R} className="track" /><circle cx="60" cy="60" r={R} className="bar" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} />
          </svg><div><strong>{pct}%</strong><small>complete</small></div>
        </div>
        <dl className="stats">
          {items.map(([label, n, c]) => <div key={label}><dt>{c && <i className={`dot ${c}`} />}{label}</dt><dd>{n}</dd></div>)}
        </dl>
      </section>


      <section className="panel">
        <div className="panel-head"><h2>Due soon</h2><Link to="/tasks" className="link">View all tasks</Link></div>
        {soon.length === 0 ? <p className="empty-sm">No upcoming deadlines. Add a due date to a task to see it here.</p> :
          soon.map((t) => <div key={t.id} className="mini"><b>{t.title}</b><span className={`chip ${t.priority}`}>{t.priority}</span><span className="muted">{fmtDate(t.dueDate)}</span></div>)}
        <Pagination page={page} pages={meta.pages} total={meta.total} limit={meta.limit} onChange={setPage} />
      </section>


    </>
    
  
  );


}