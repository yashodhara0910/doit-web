import React, { useEffect, useState } from 'react';
import { Check, Plus, NotebookPen, ArrowRight } from 'lucide-react';
import { api, CATEGORIES } from '../api/client';

export default function DashboardPage({ onNavigate, onOpenReview, refreshKey }) {
  const [data, setData] = useState(null);
  const [now, setNow] = useState(new Date());
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCat, setQuickCat] = useState('DSA');
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const load = () => {
    api('/api/dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, [refreshKey]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    try {
      await api('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: quickTitle.trim(), category: quickCat, priority: 'MEDIUM' }),
      });
      setQuickTitle('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTask = async (id) => {
    await api(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
    load();
  };

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Kolkata',
  });

  if (error) return <div className="notice error">{error}</div>;
  if (!data) return <div className="page-subtitle">Loading dashboard...</div>;

  const pending = (data.todayTasks || []).filter((t) => !t.completed);
  const completed = (data.todayTasks || []).filter((t) => t.completed);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {data.ownerName || 'Yash'}</h1>
          <p className="page-subtitle">
            {formattedDate} • {formattedTime} IST
          </p>
        </div>
        <button className="btn btn-primary" onClick={onOpenReview}>
          <NotebookPen size={16} />
          {data.reviewSubmittedToday ? 'Edit Daily Review' : 'Daily Progress Update'}
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Today's Completion</div>
          <div className="kpi-value">{data.todayCompletionPercent}%</div>
          <div className="progress-track">
            <div className="progress-fill success" style={{ width: `${data.todayCompletionPercent}%` }} />
          </div>
          <div className="kpi-note">{data.todayCompleted} of {data.todayTotal} tasks done</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Weekly Progress</div>
          <div className="kpi-value">{data.weeklyProgressPercent}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${data.weeklyProgressPercent}%` }} />
          </div>
          <div className="kpi-note">Tasks completed this week</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Monthly Progress</div>
          <div className="kpi-value">{data.monthlyProgressPercent}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${data.monthlyProgressPercent}%` }} />
          </div>
          <div className="kpi-note">Tasks completed this month</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">2027 Yearly Goals</div>
          <div className="kpi-value">{data.yearlyGoalPercent}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${data.yearlyGoalPercent}%` }} />
          </div>
          <div className="kpi-note">{data.goalsCompleted} / {data.goalsCount} goals completed</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Today's Focus ({pending.length} pending, {completed.length} done)</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('tasks')}>
              All Tasks <ArrowRight size={14} />
            </button>
          </div>

          <form onSubmit={handleQuickAdd} style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 180 }}
              placeholder="Quick add a task for today..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
            />
            <select
              className="select"
              style={{ width: 140 }}
              value={quickCat}
              onChange={(e) => setQuickCat(e.target.value)}
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="btn btn-primary" type="submit">
              <Plus size={16} /> Add
            </button>
          </form>

          {data.todayTasks.length === 0 ? (
            <div className="empty">No tasks added for today yet. Add your first focus task above.</div>
          ) : (
            <div className="task-list">
              {data.todayTasks.slice(0, 8).map((t) => (
                <div key={t.id} className={`task-item ${t.completed ? 'completed' : ''}`}>
                  <button
                    type="button"
                    className={`check-btn ${t.completed ? 'checked' : ''}`}
                    onClick={() => toggleTask(t.id)}
                    aria-label="Toggle complete"
                  >
                    {t.completed && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div className="task-body">
                    <div className="task-title">{t.title}</div>
                    <div className="task-meta">
                      <span className="badge">{t.category}</span>
                      <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-stack">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Nightly Review Status</h2>
              <span className={`badge ${data.reviewSubmittedToday ? 'badge-done' : 'badge-medium'}`}>
                {data.reviewSubmittedToday ? 'Updated' : 'Pending'}
              </span>
            </div>
            <p className="page-subtitle" style={{ marginBottom: 14 }}>
              {data.reviewSubmittedToday
                ? 'You already logged your progress for today. You can edit it anytime before sleep.'
                : 'Take 5 minutes tonight to record what you accomplished, DSA problems solved, and tomorrow’s focus.'}
            </p>
            <button className="btn btn-secondary" onClick={onOpenReview} style={{ width: '100%' }}>
              <NotebookPen size={15} />
              {data.reviewSubmittedToday ? 'Update Today’s Review' : 'Write Today’s Review'}
            </button>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Summary</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: 12, background: 'var(--surface-subtle)', borderRadius: 8 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Completed Today</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--success)' }}>{completed.length}</div>
              </div>
              <div style={{ padding: 12, background: 'var(--surface-subtle)', borderRadius: 8 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Pending Today</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--warning)' }}>{pending.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
