import React, { useEffect, useState } from 'react';
import { Check, Pencil, Trash2, Plus, NotebookPen } from 'lucide-react';
import { api, CATEGORIES, PRIORITIES } from '../api/client';

const EMPTY_FORM = {
  title: '',
  category: 'DSA',
  priority: 'MEDIUM',
  dueDate: '',
};

export default function TasksPage({ onOpenReview }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [range, setRange] = useState('day');
  const [tasks, setTasks] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    api(`/api/tasks?date=${date}&range=${range}`)
      .then(setTasks)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, [date, range]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        priority: form.priority,
        dueDate: form.dueDate || null,
        taskDate: date,
      };
      if (editingId) {
        await api(`/api/tasks/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/api/tasks', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title,
      category: task.category,
      priority: task.priority,
      dueDate: task.dueDate || '',
    });
  };

  const toggle = async (id) => {
    await api(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
    load();
  };

  const remove = async (id) => {
    await api(`/api/tasks/${id}`, { method: 'DELETE' });
    load();
  };

  const visible = filterCat === 'All' ? tasks : tasks.filter((t) => t.category === filterCat);
  const pending = visible.filter((t) => !t.completed);
  const completed = visible.filter((t) => t.completed);
  const completionPct = visible.length === 0 ? 0 : Math.round((completed.length * 100) / visible.length);
  const rangeLabel = range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : date;

  const renderTask = (t) => (
    <div key={t.id} className={`task-item ${t.completed ? 'completed' : ''}`}>
      <button
        type="button"
        className={`check-btn ${t.completed ? 'checked' : ''}`}
        onClick={() => toggle(t.id)}
        aria-label="Toggle task"
      >
        {t.completed && <Check size={13} strokeWidth={3} />}
      </button>
      <div className="task-body">
        <div className="task-title">{t.title}</div>
        <div className="task-meta">
          <span className="badge">{t.category}</span>
          <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
          {range !== 'day' && t.taskDate && <span>Scheduled: {t.taskDate}</span>}
          {t.dueDate && <span>Due: {t.dueDate}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(t)} aria-label="Edit">
          <Pencil size={14} />
        </button>
        <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => remove(t.id)} aria-label="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Tasks</h1>
          <p className="page-subtitle">Viewing tasks for {rangeLabel} — {completed.length} of {visible.length} completed ({completionPct}%).</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="tabs">
            <button type="button" className={`tab-btn ${range === 'day' ? 'active' : ''}`} onClick={() => setRange('day')}>Day</button>
            <button type="button" className={`tab-btn ${range === 'week' ? 'active' : ''}`} onClick={() => setRange('week')}>This Week</button>
            <button type="button" className={`tab-btn ${range === 'month' ? 'active' : ''}`} onClick={() => setRange('month')}>This Month</button>
          </div>
          <input className="input" type="date" style={{ width: 160 }} value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn btn-secondary" onClick={onOpenReview}>
            <NotebookPen size={15} /> Daily Review
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 500 }}>
          <span>{range === 'day' ? 'Day' : range === 'week' ? 'Weekly' : 'Monthly'} Task Progress</span>
          <strong>{completed.length} / {visible.length} completed ({completionPct}%)</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill success" style={{ width: `${completionPct}%` }} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field">
            <label>{editingId ? 'Edit Task' : 'New Task'}</label>
            <input
              className="input"
              placeholder="e.g. Solve 2 sliding window problems in Java"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="field">
              <label>Category</label>
              <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Priority</label>
              <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Deadline (Optional)</label>
              <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          {error && <div className="notice error">{error}</div>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" type="submit">
              <Plus size={15} /> {editingId ? 'Update Task' : 'Add Task'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="filter-pills">
        {['All', ...CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            className={`pill ${filterCat === c ? 'active' : ''}`}
            onClick={() => setFilterCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Pending ({pending.length})</h2>
          </div>
          {pending.length === 0 ? (
            <div className="empty">No pending tasks.</div>
          ) : (
            <div className="task-list">{pending.map(renderTask)}</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Completed ({completed.length})</h2>
          </div>
          {completed.length === 0 ? (
            <div className="empty">No completed tasks yet.</div>
          ) : (
            <div className="task-list">{completed.map(renderTask)}</div>
          )}
        </div>
      </div>
    </div>
  );
}
