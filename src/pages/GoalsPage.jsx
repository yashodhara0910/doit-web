import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api, CATEGORIES } from '../api/client';

const STATUSES = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'];
const EMPTY = {
  title: '',
  category: 'Academics',
  targetDate: '2027-12-31',
  description: '',
  progressPercent: 0,
  status: 'IN_PROGRESS',
};

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => {
    api('/api/goals').then(setGoals).catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, progressPercent: Number(form.progressPercent) };
      if (editingId) {
        await api(`/api/goals/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/api/goals', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm(EMPTY);
      setEditingId(null);
      setFormOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const quickUpdateProgress = async (goal, nextVal) => {
    await api(`/api/goals/${goal.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: goal.title,
        category: goal.category,
        targetDate: goal.targetDate,
        description: goal.description,
        progressPercent: Number(nextVal),
        status: Number(nextVal) >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
      }),
    });
    load();
  };

  const remove = async (id) => {
    await api(`/api/goals/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">2027 Goals</h1>
          <p className="page-subtitle">Track long-term milestones across Academics, DSA, Development, AI, Career & Fitness.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingId(null); setForm(EMPTY); setFormOpen(!formOpen); }}>
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {formOpen && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label>Goal Name</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="field">
                <label>Category</label>
                <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Target Date</label>
                <input className="input" type="date" value={form.targetDate || ''} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
              </div>
              <div className="field">
                <label>Status</label>
                <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea className="textarea" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field">
              <label>Progress: {form.progressPercent}%</label>
              <input type="range" min="0" max="100" value={form.progressPercent} onChange={(e) => setForm({ ...form, progressPercent: e.target.value })} />
            </div>
            {error && <div className="notice error">{error}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" type="submit">{editingId ? 'Save Changes' : 'Create Goal'}</button>
              <button className="btn btn-secondary" type="button" onClick={() => setFormOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid-2">
        {goals.map((g) => (
          <div key={g.id} className="card">
            <div className="card-header" style={{ alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  <span className="badge badge-accent">{g.category}</span>
                  <span className={`badge ${g.status === 'COMPLETED' ? 'badge-done' : ''}`}>{g.status.replace('_', ' ')}</span>
                </div>
                <h3 className="card-title">{g.title}</h3>
              </div>
              <div className="task-actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditingId(g.id);
                    setForm({
                      title: g.title,
                      category: g.category,
                      targetDate: g.targetDate || '',
                      description: g.description || '',
                      progressPercent: g.progressPercent,
                      status: g.status,
                    });
                    setFormOpen(true);
                  }}
                >
                  <Pencil size={14} />
                </button>
                <button className="btn btn-danger-ghost btn-sm" onClick={() => remove(g.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {g.description && <p className="page-subtitle" style={{ marginBottom: 12 }}>{g.description}</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>Progress</span>
              <strong>{g.progressPercent}%</strong>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${g.progressPercent >= 100 ? 'success' : ''}`} style={{ width: `${g.progressPercent}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, gap: 10 }}>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                style={{ flex: 1, accentColor: 'var(--accent)' }}
                value={g.progressPercent}
                onChange={(e) => quickUpdateProgress(g, e.target.value)}
              />
              {g.targetDate && <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Target: {g.targetDate}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
