
import { useCallback, useState } from 'react';
import api, { errMsg } from '../api';
import { useToast } from '../context.jsx';

export default function Tasks() {
  const toast = useToast();

  const [q, setQ] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    q: '',
    status: '',
    priority: '',
    due: '',
    sort: 'newest'
  });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks', {
        params: filters
      });

      setTasks(data.tasks);
    } catch (e) {
      toast.error(errMsg(e));
    }

    setLoading(false);
  }, [filters, toast]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>My tasks</h1>
          <p className="muted">
            {tasks.length} task{tasks.length !== 1 && 's'} shown
          </p>
        </div>

        <button className="btn">
          New task
        </button>
      </header>
    </>
  );
}
