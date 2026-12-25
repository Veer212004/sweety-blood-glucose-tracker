import { useCallback, useEffect, useState } from 'react';
import { api, SLOTS, today } from './api.js';

const LIMIT = 20;
const empty = () => ({ date: today(), slot: 'fasting', value: '' });

export default function Readings() {
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () => api(`/readings?page=${page}&limit=${LIMIT}`).then(setList).catch((e) => setError(e.message)),
    [page],
  );
  useEffect(() => { load(); }, [load]);

  function reset() {
    setEditId(null);
    setForm(empty());
    setError('');
  }

  async function run(action) {
    setError('');
    try {
      await action();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  function submit(event) {
    event.preventDefault();
    run(async () => {
      await api(editId ? `/readings/${editId}` : '/readings', { method: editId ? 'PUT' : 'POST', body: form });
      reset();
    });
  }

  function remove(id) {
    if (!window.confirm('Delete this reading?')) return;
    run(async () => {
      await api(`/readings/${id}`, { method: 'DELETE' });
      if (id === editId) reset();
      if (list.data.length === 1 && page > 1) setPage(page - 1);
    });
  }

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <section>
      {/* noValidate so that our own error messages are shown */}
      <form onSubmit={submit} noValidate>
        <label>Date<input type="date" value={form.date} max={today()} onChange={change('date')} /></label>
        <label>
          Time slot
          <select value={form.slot} onChange={change('slot')}>
            {Object.entries(SLOTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Value (mg/dl)<input type="number" inputMode="numeric" value={form.value} onChange={change('value')} /></label>
        <button>{editId ? 'Save changes' : 'Add reading'}</button>
        {editId && <button type="button" className="quiet" onClick={reset}>Cancel</button>}
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      {list?.total === 0 && <p>No readings yet. Add your first one above.</p>}
      {list?.total > 0 && (
        <>
          <div className="scroll">
            <table>
              <thead><tr><th>Date</th><th>Slot</th><th>mg/dl</th><th>Actions</th></tr></thead>
              <tbody>
                {list.data.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>{SLOTS[r.slot]}</td>
                    <td>{r.value}</td>
                    <td>
                      <button className="quiet" onClick={() => { setEditId(r.id); setForm(r); setError(''); }}>Edit</button>
                      <button className="quiet" onClick={() => remove(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <button className="quiet" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            Page {page} of {Math.max(1, Math.ceil(list.total / LIMIT))}
            <button className="quiet" disabled={page * LIMIT >= list.total} onClick={() => setPage(page + 1)}>Next</button>
          </p>
        </>
      )}
    </section>
  );
}
